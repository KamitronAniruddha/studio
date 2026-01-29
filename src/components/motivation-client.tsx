
'use client';

import { useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Lightbulb, Loader2, Save, Trash2, Wand2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { generateQuoteAction } from '@/app/dashboard/motivation/actions';
import { Skeleton } from './ui/skeleton';
import { useUserProfile } from '@/contexts/user-profile-context';

interface Quote {
    id: string;
    text: string;
    isAiGenerated: boolean;
    createdAt: any;
}

export function MotivationClient() {
    const { toast } = useToast();
    const { profile, loading: profileLoading } = useUserProfile();

    const [aiQuote, setAiQuote] = useState<string | null>(null);
    const [newQuote, setNewQuote] = useState('');
    const [isGenerating, startGenerating] = useTransition();
    const [savedQuotes, setSavedQuotes] = useState<Quote[]>([]);
    const [isLoadingQuotes, setIsLoadingQuotes] = useState(false); // For simulating loading state if needed in future

    const handleGenerateQuote = () => {
        if (!profile?.exam) return;

        startGenerating(async () => {
            const result = await generateQuoteAction(profile.exam!);
            if (result.error) {
                toast({ variant: 'destructive', title: 'Error', description: result.error });
            } else if (result.quote) {
                setAiQuote(result.quote);
            }
        });
    };
    
    const handleSaveQuote = (text: string, isAi: boolean) => {
        if (!text.trim()) return;

        const quoteData: Quote = {
            id: new Date().toISOString(), // Use timestamp for unique key
            text: text.trim(),
            isAiGenerated: isAi,
            createdAt: new Date(),
        };
        
        setSavedQuotes(prev => [quoteData, ...prev]);

        toast({ title: 'Quote Saved!', description: 'It has been added to your collection.' });
        if (isAi) {
            setAiQuote(null); // Clear the AI quote after saving
        } else {
            setNewQuote(''); // Clear the input field
        }
    };

    const handleDeleteQuote = (quoteId: string) => {
        setSavedQuotes(prev => prev.filter(q => q.id !== quoteId));
        toast({ title: 'Quote Deleted', variant: 'destructive' });
    };

    return (
        <div className="grid gap-8 md:grid-cols-2">
            {/* AI Quote Generator */}
            <div className="space-y-6">
                <Card className="bg-card/50 backdrop-blur-sm border-primary/20">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-3">
                            <Lightbulb className="h-6 w-6 text-primary" />
                            <span>AI Quote Generator</span>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {isGenerating && (
                            <div className="p-6 text-center text-muted-foreground flex items-center justify-center gap-2">
                                <Loader2 className="h-5 w-5 animate-spin" /> Generating...
                            </div>
                        )}
                        {aiQuote && !isGenerating && (
                            <div className="relative group">
                                <blockquote className="border-l-4 border-primary pl-4 italic text-lg">
                                    {aiQuote}
                                </blockquote>
                                <Button size="icon" variant="ghost" className="absolute top-0 right-0 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => handleSaveQuote(aiQuote, true)}>
                                    <Save className="h-5 w-5" />
                                </Button>
                            </div>
                        )}
                        {!aiQuote && !isGenerating && (
                             <p className="text-muted-foreground text-center p-6">Click the button to generate a new motivational quote for your {profile?.exam} prep.</p>
                        )}
                        <Button onClick={handleGenerateQuote} disabled={isGenerating || profileLoading} className="w-full">
                            {isGenerating ? <Loader2 className="h-5 w-5 animate-spin" /> : <Wand2 className="h-5 w-5 mr-2" />}
                            {isGenerating ? 'Inspiring you...' : 'Generate New Quote'}
                        </Button>
                    </CardContent>
                </Card>

                <Card className="bg-card/50 backdrop-blur-sm">
                    <CardHeader>
                        <CardTitle>Add Your Own Quote</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Textarea
                            placeholder="Type your favorite quote here..."
                            value={newQuote}
                            onChange={(e) => setNewQuote(e.target.value)}
                            rows={3}
                        />
                        <Button onClick={() => handleSaveQuote(newQuote, false)} disabled={!newQuote.trim()} className="w-full">
                            <Save className="h-5 w-5 mr-2" />
                            Save My Quote
                        </Button>
                    </CardContent>
                </Card>
            </div>

            {/* Saved Quotes List */}
            <div className="space-y-6">
                <Card className="bg-card/50 backdrop-blur-sm h-full">
                    <CardHeader>
                        <CardTitle>Your Saved Quotes</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {isLoadingQuotes && (
                            <div className="space-y-4">
                                <Skeleton className="h-16 w-full" />
                                <Skeleton className="h-16 w-full" />
                                <Skeleton className="h-16 w-full" />
                            </div>
                        )}
                        {!isLoadingQuotes && savedQuotes && savedQuotes.length === 0 && (
                            <p className="text-muted-foreground text-center py-10">You haven&apos;t saved any quotes yet.</p>
                        )}
                        {!isLoadingQuotes && savedQuotes && savedQuotes.length > 0 && (
                            <ul className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
                                {savedQuotes.map((quote) => (
                                    <li key={quote.id} className="group relative rounded-lg p-4 bg-background/50 border border-border transition-colors hover:border-primary/50">
                                        <blockquote className="pr-8">
                                            <p className="text-foreground">{quote.text}</p>
                                            {quote.isAiGenerated && <footer className="text-xs text-primary mt-2">AI Generated</footer>}
                                        </blockquote>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="absolute top-2 right-2 h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                                            onClick={() => handleDeleteQuote(quote.id)}
                                        >
                                            <Trash2 className="h-4 w-4 text-destructive" />
                                        </Button>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
