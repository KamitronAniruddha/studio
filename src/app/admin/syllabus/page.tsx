
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
  } from '@/components/ui/card';
  
export default function AdminSyllabusPage() {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center p-4 bg-background">
            <Card className="w-full max-w-4xl">
                <CardHeader>
                    <CardTitle className="text-2xl">Syllabus Management</CardTitle>
                    <CardDescription>
                        Here you can add, edit, or delete syllabus content for both NEET and JEE exams.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex h-64 items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 bg-muted/20">
                        <p className="text-muted-foreground">Syllabus editor coming soon...</p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
