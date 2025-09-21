'use client';

import { useState, useTransition } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import {
  ArrowRight,
  BrainCircuit,
  Loader,
  Target,
  GraduationCap,
  Sparkles,
  User,
  Clock,
  CalendarDays,
} from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import type { FormData, CareerSuggestion, RoadmapStep } from '@/lib/types';
import { getCareerSuggestions, getLearningRoadmap } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Logo } from './logo';
import { ActionItems } from './action-items';
import { ResourceSuggestions } from './resource-suggestions';
import { RoadmapCalendar } from './roadmap-calendar';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { RoadmapTree } from './roadmap-tree';

const formSchema = z.object({
  interests: z.string().min(10, 'Please tell us a bit more about your interests.'),
  skills: z.string().min(10, 'Please tell us a bit more about your skills.'),
  learningGoals: z.string().min(10, 'Please tell us a bit more about your learning goals.'),
  timeAvailability: z.string().min(1, 'Please select your time availability.'),
});

const steps = [
  { id: 1, title: 'Your Profile', icon: User },
  { id: 2, title: 'Your Goals', icon: Target },
  { id: 3, title: 'Career Paths', icon: BrainCircuit },
  { id: 4, title: 'Learning Roadmap', icon: GraduationCap },
];

export function MainPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, startFormTransition] = useTransition();
  const [isGenerating, startAItransition] = useTransition();
  const [careerSuggestions, setCareerSuggestions] = useState<CareerSuggestion | null>(null);
  const [selectedCareer, setSelectedCareer] = useState<string | null>(null);
  const [learningRoadmap, setLearningRoadmap] = useState<RoadmapStep[] | null>(null);
  const { toast } = useToast();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      interests: '',
      skills: '',
      learningGoals: '',
      timeAvailability: '',
    },
    shouldUnregister: false,
  });

  const onSubmit = (data: FormData) => {
    startFormTransition(async () => {
      try {
        const result = await getCareerSuggestions(data);
        setCareerSuggestions(result);
        setCurrentStep(3);
      } catch (error) {
        toast({
          variant: 'destructive',
          title: 'Error getting suggestions',
          description: error instanceof Error ? error.message : 'An unknown error occurred.',
        });
      }
    });
  };

  const handleSelectCareer = (careerPath: string) => {
    setSelectedCareer(careerPath);
    const formData = form.getValues();
    startAItransition(async () => {
      try {
        const roadmap = await getLearningRoadmap({
          careerPath,
          userSkills: formData.skills,
          timeAvailability: formData.timeAvailability,
          assessmentResults: formData.learningGoals, // Keep this as is for now as per the function signature
        });
        setLearningRoadmap(roadmap);
        setCurrentStep(4);
      } catch (error) {
        toast({
          variant: 'destructive',
          title: 'Error generating roadmap',
          description: error instanceof Error ? error.message : 'An unknown error occurred.',
        });
      }
    });
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const progress = (currentStep / steps.length) * 100;

  const handleNext = async () => {
    const isValid = await form.trigger(['interests', 'skills']);
    if (isValid) {
      setCurrentStep(2);
    }
  };

  const handleGetSuggestions = async () => {
    const isValid = await form.trigger(['learningGoals', 'timeAvailability']);
    if (isValid) {
      form.handleSubmit(onSubmit)();
    }
  };


  const renderContent = () => {
    if (currentStep <= 2) {
      return (
        <FormProvider {...form}>
          <Form {...form}>
            <form onSubmit={e => e.preventDefault()} className="space-y-8">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary">
                      {currentStep === 1 ? <User size={18} /> : <Target size={18} />}
                    </div>
                    {steps[currentStep-1].title}
                  </CardTitle>
                  <CardDescription>
                    {currentStep === 1
                      ? "Let's start by getting to know you."
                      : "Help us understand your availability and goals."}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className={cn(currentStep !== 1 && 'hidden')}>
                    <FormField
                      control={form.control}
                      name="interests"
                      render={({ field }) => (
                        <FormItem className="mb-4">
                          <FormLabel>Your Interests</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="e.g., Playing video games, building models, data analysis, creative writing..."
                              {...field}
                            />
                          </FormControl>
                          <FormDescription>
                            List your hobbies, passions, and subjects you enjoy.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="skills"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Your Skills</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="e.g., Python, public speaking, project management, Photoshop..."
                              {...field}
                            />
                          </FormControl>
                          <FormDescription>
                            List any skills you have, technical or soft.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className={cn(currentStep !== 2 && 'hidden')}>
                     <FormField
                      control={form.control}
                      name="learningGoals"
                      render={({ field }) => (
                        <FormItem className="mb-4">
                          <FormLabel>What do you want to learn?</FormLabel>
                          <FormControl>
                             <Textarea
                              placeholder="e.g., I want to learn how to build mobile apps, or I'd like to get better at data visualization..."
                              {...field}
                            />
                          </FormControl>
                          <FormDescription>
                            Describe the skills or technologies you're excited to learn about.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="timeAvailability"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Weekly Time Availability</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="How much time can you dedicate to learning?" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="2-5 hours per week">2-5 hours</SelectItem>
                              <SelectItem value="5-10 hours per week">5-10 hours</SelectItem>
                              <SelectItem value="10-15 hours per week">10-15 hours</SelectItem>
                              <SelectItem value="15+ hours per week">15+ hours</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </CardContent>
                <CardFooter className="flex justify-between">
                  <Button type="button" variant="outline" onClick={handleBack} disabled={currentStep === 1}>
                    Back
                  </Button>
                  {currentStep === 1 ? (
                    <Button type="button" onClick={handleNext}>
                      Next <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  ) : (
                    <Button type="button" onClick={handleGetSuggestions} disabled={isSubmitting}>
                      {isSubmitting ? (
                        <>
                          <Loader className="mr-2 h-4 w-4 animate-spin" />
                          Generating...
                        </>
                      ) : (
                         <>
                          Get Suggestions <Sparkles className="ml-2 h-4 w-4" />
                         </>
                      )}
                    </Button>
                  )}
                </CardFooter>
              </Card>
            </form>
          </Form>
        </FormProvider>
      );
    }
    
    if (currentStep === 3) {
      if (isSubmitting) return <Skeleton className="h-96 w-full" />;
      return (
        <div className="space-y-6">
           <div className="text-center">
             <h2 className="text-2xl font-bold tracking-tight">Suggested Career Paths</h2>
              <div className="prose prose-sm mx-auto mt-2 text-muted-foreground text-left">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {careerSuggestions?.reasoning}
                </ReactMarkdown>
              </div>
           </div>
          <div className="grid gap-6 md:grid-cols-1">
            {careerSuggestions?.careerPaths.map((career, index) => (
              <Card key={index} className="flex flex-col">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-xl">
                    <BrainCircuit size={20} className="text-primary"/>
                    {career.path}
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex-grow">
                   <Tabs defaultValue="paragraph" className="w-full">
                    <TabsList className="grid w-full grid-cols-3">
                      <TabsTrigger value="paragraph">Paragraph</TabsTrigger>
                      <TabsTrigger value="tree">Tree View</TabsTrigger>
                      <TabsTrigger value="summary">Summary</TabsTrigger>
                    </TabsList>
                    <TabsContent value="paragraph" className="prose prose-sm mt-4 text-foreground">
                       <ReactMarkdown remarkPlugins={[remarkGfm]}>{career.paragraph}</ReactMarkdown>
                    </TabsContent>
                    <TabsContent value="tree" className="prose prose-sm mt-4 text-foreground">
                      <RoadmapTree treeData={career.tree} />
                    </TabsContent>
                    <TabsContent value="summary" className="prose prose-sm mt-4 text-foreground">
                       <ReactMarkdown remarkPlugins={[remarkGfm]}>{career.summary}</ReactMarkdown>
                    </TabsContent>
                  </Tabs>
                </CardContent>
                <CardFooter>
                  <Button onClick={() => handleSelectCareer(career.path)} className="w-full" disabled={isGenerating}>
                    {isGenerating && selectedCareer === career.path ? (
                       <Loader className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      'Build Roadmap'
                    )}
                    
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
          <div className="text-center">
            <Button variant="outline" onClick={handleBack}>
              Back to form
            </Button>
          </div>
        </div>
      );
    }

    if (currentStep === 4) {
      if (isGenerating) return <Skeleton className="h-96 w-full" />;

      return (
        <Card>
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-2xl flex items-center gap-3">
                  <GraduationCap className="h-7 w-7 text-primary" />
                  Your Roadmap to Becoming a {selectedCareer}
                </CardTitle>
                <CardDescription className="flex items-center gap-2 pt-2">
                  <Clock size={16}/>
                  Based on your availability of {form.getValues().timeAvailability}.
                </CardDescription>
              </div>
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline">
                    <CalendarDays className="mr-2 h-4 w-4" />
                    View on Calendar
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-4xl">
                  <DialogHeader>
                    <DialogTitle>Your Learning Calendar</DialogTitle>
                  </DialogHeader>
                  <RoadmapCalendar roadmap={learningRoadmap || []} />
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <Accordion type="single" collapsible className="w-full">
              {learningRoadmap?.map((step, index) => (
                <AccordionItem value={`item-${index}`} key={index}>
                  <AccordionTrigger className="text-left">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-bold">
                        {index + 1}
                      </div>
                      <span className="font-semibold">{step.title}</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="pl-14 pr-4">
                    <p className="text-muted-foreground mb-4">{step.description}</p>
                    <ActionItems
                      items={step.actionItems}
                    />
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>

            {learningRoadmap && (
              <ResourceSuggestions roadmap={learningRoadmap.map(s => s.title).join('\n')} />
            )}
            
            <div className="text-center pt-4">
              <Button variant="outline" onClick={() => setCurrentStep(3)}>
                Back to Career Paths
              </Button>
            </div>
          </CardContent>
        </Card>
      );
    }
    return null;
  };


  return (
    <div className="container mx-auto max-w-4xl p-4 md:p-8">
      <header className="text-center mb-8">
        <div className="flex items-center justify-center gap-3 mb-2">
          <Logo className="h-10 w-10" />
          <h1 className="text-4xl font-headline font-bold tracking-tight">CareerCompass</h1>
        </div>
        <p className="text-muted-foreground">Your personalized guide to a successful career.</p>
      </header>
      <div className="mb-8 space-y-4">
        <Progress value={progress} className="w-full" />
        <div className="flex justify-between">
          {steps.map(s => (
            <div
              key={s.id}
              className={cn(
                'flex flex-col items-center gap-1 text-xs font-medium w-24',
                currentStep >= s.id ? 'text-primary' : 'text-muted-foreground'
              )}
            >
              <div
                className={cn(
                  'w-6 h-6 rounded-full flex items-center justify-center border-2',
                  currentStep >= s.id ? 'bg-primary text-primary-foreground border-primary' : 'bg-muted border-border'
                )}
              >
                <s.icon size={14} />
              </div>
              <span className="text-center">{s.title}</span>
            </div>
          ))}
        </div>
      </div>
      <main>{renderContent()}</main>
    </div>
  );
}
