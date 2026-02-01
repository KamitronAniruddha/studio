
'use client';

import { useProgress } from '@/hooks/use-progress';
import { useSyllabus } from '@/contexts/syllabus-context';
import { useUserProfile } from '@/contexts/user-profile-context';
import { Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { useMemo } from 'react';
import type { Subject } from '@/lib/types';
import { ALL_SUBJECTS } from '@/lib/neet-syllabus';


const COLORS = ['hsl(var(--primary))', 'hsl(var(--muted))'];
const RADIAN = Math.PI / 180;

const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  return (
    <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central">
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};


export function InterpretationCharts() {
  const { progress, isLoaded: progressLoaded } = useProgress();
  const { syllabuses, loading: syllabusLoading } = useSyllabus();
  const { profile, loading: profileLoading } = useUserProfile();

  const chartData = useMemo(() => {
    if (!profile || !syllabuses || !progress) return null;

    const examSyllabus = syllabuses[profile.exam!];
    if (!examSyllabus) return null;

    let totalChapters = 0;
    let completedChapters = 0;
    const subjectCompletion: { subject: string, name: string, completion: number, total: number, completed: number }[] = [];
    
    const subjectsForExam = Object.keys(ALL_SUBJECTS[profile.exam as 'NEET' | 'JEE']) as Subject[];

    for (const subject of subjectsForExam) {
        if (subject === 'chemistry') continue; // Skip combined chemistry
        
        const subjectProgress = progress[subject];
        const syllabusChapters = examSyllabus[subject]?.chapters || [];
        const subjectTotal = syllabusChapters.length;
        if(subjectTotal === 0) continue;

        let subjectCompleted = 0;
        if(subjectProgress) {
            subjectCompleted = syllabusChapters.filter(ch => subjectProgress[ch]?.completed).length;
        }

        totalChapters += subjectTotal;
        completedChapters += subjectCompleted;
        
        const name = subject.split('-').map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(' ');
        subjectCompletion.push({ 
            subject: name, 
            name,
            completion: subjectTotal > 0 ? (subjectCompleted / subjectTotal) * 100 : 0,
            total: subjectTotal,
            completed: subjectCompleted,
        });
    }

    const pieData = [
      { name: 'Completed', value: completedChapters },
      { name: 'Pending', value: totalChapters - completedChapters },
    ];
    
    return { pieData, barData: subjectCompletion, totalChapters, completedChapters };

  }, [profile, syllabuses, progress]);


  if (progressLoading || syllabusLoading || !progressLoaded) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!chartData) {
    return <p>Could not load chart data.</p>
  }

  const { pieData, barData, totalChapters, completedChapters } = chartData;

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-5">
        <Card className="lg:col-span-2 bg-card/50 backdrop-blur-sm">
            <CardHeader>
                <CardTitle>Overall Syllabus Completion</CardTitle>
                <CardDescription>
                    You have completed {completedChapters} out of {totalChapters} chapters.
                </CardDescription>
            </CardHeader>
            <CardContent>
                 <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                        <Pie
                            data={pieData}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={renderCustomizedLabel}
                            outerRadius={100}
                            fill="#8884d8"
                            dataKey="value"
                        >
                            {pieData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip formatter={(value) => `${value} chapters`} />
                        <Legend />
                    </PieChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
        <Card className="lg:col-span-3 bg-card/50 backdrop-blur-sm">
            <CardHeader>
                <CardTitle>Subject-wise Progress</CardTitle>
                <CardDescription>
                    Completion percentage for each subject.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={barData}>
                        <XAxis
                            dataKey="subject"
                            stroke="#888888"
                            fontSize={12}
                            tickLine={false}
                            axisLine={false}
                        />
                        <YAxis
                            stroke="#888888"
                            fontSize={12}
                            tickLine={false}
                            axisLine={false}
                            tickFormatter={(value) => `${value}%`}
                        />
                        <Tooltip 
                           formatter={(value, name, props) => {
                                const { completed, total } = props.payload;
                                return [`${value.toFixed(1)}% (${completed}/${total})`, 'Completion'];
                           }}
                           cursor={{ fill: 'hsl(var(--muted))' }}
                        />
                        <Bar dataKey="completion" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
    </div>
  );
}
