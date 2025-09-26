'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion, AnimatePresence } from 'framer-motion';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, Weight, Ruler } from 'lucide-react';
import BmiScale from './bmi-scale';
import { getBmiCategory } from '@/lib/bmi-categories';
import { generateBmiInterpretation } from '@/ai/flows/bmi-category-interpretation';

const formSchema = z
  .discriminatedUnion('unit', [
    z.object({
      unit: z.literal('metric'),
      weight: z.string().min(1, 'Weight is required').pipe(z.coerce.number({ invalid_type_error: 'Invalid number' }).positive('Weight must be positive')),
      height: z.string().min(1, 'Height is required').pipe(z.coerce.number({ invalid_type_error: 'Invalid number' }).positive('Height must be positive')),
    }),
    z.object({
      unit: z.literal('imperial'),
      weight: z.string().min(1, 'Weight is required').pipe(z.coerce.number({ invalid_type_error: 'Invalid number' }).positive('Weight must be positive')),
      heightFt: z.string().min(1, 'Height is required').pipe(z.coerce.number({ invalid_type_error: 'Invalid number' }).nonnegative('Cannot be negative')),
      heightIn: z.string().min(1, 'Height is required').pipe(z.coerce.number({ invalid_type_error: 'Invalid number' }).nonnegative('Cannot be negative').max(11.99, 'Must be less than 12')),
    }),
  ])
  .refine(
    (data) => {
      if (data.unit === 'imperial') {
        return Number(data.heightFt) > 0 || Number(data.heightIn) > 0;
      }
      return true;
    },
    {
      message: 'Height must be a positive value.',
      path: ['heightFt'],
    }
  );

type FormValues = z.infer<typeof formSchema>;

export default function BmiCalculator() {
  const [bmiResult, setBmiResult] = useState<number | null>(null);
  const [interpretation, setInterpretation] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      unit: 'metric',
      weight: '',
      height: '',
    },
  });

  const unit = form.watch('unit');

  const onSubmit = async (data: FormValues) => {
    setIsLoading(true);
    setBmiResult(null);
    setInterpretation(null);

    let weightInKg: number;
    let heightInM: number;

    if (data.unit === 'imperial') {
      weightInKg = Number(data.weight) * 0.453592;
      heightInM = Number(data.heightFt) * 0.3048 + Number(data.heightIn) * 0.0254;
    } else {
      weightInKg = Number(data.weight);
      heightInM = Number(data.height) / 100; // Assuming cm for metric height
    }

    if (heightInM === 0) {
      form.setError('height', { type: 'manual', message: 'Height cannot be zero.' });
      setIsLoading(false);
      return;
    }

    const bmi = weightInKg / (heightInM * heightInM);
    setBmiResult(bmi);

    try {
      const result = await generateBmiInterpretation({ bmi });
      setInterpretation(result.interpretation);
    } catch (error: any) {
      console.error('Error fetching BMI interpretation:', error);
      const category = getBmiCategory(bmi);
      let errorMessage = `Your BMI falls into the ${
        category?.name || 'General'
      } category. Please consult a healthcare provider for more information.`;
      if (error.message && (error.message.includes('GEMINI_API_KEY') || error.message.includes('API key not valid'))) {
        errorMessage =
          'The AI-powered interpretation could not be generated. Please ensure your GEMINI_API_KEY is set in the .env file.';
      }
      setInterpretation(errorMessage);
    }

    setIsLoading(false);
  };

  return (
    <div className="space-y-8">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-bold">BMI Calculator</CardTitle>
          <CardDescription>
            Select your preferred units and enter your details below.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="unit"
                render={({ field }) => (
                  <FormItem className="space-y-3">
                    <FormLabel>Unit System</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={(value) => {
                          field.onChange(value);
                          form.reset({
                            unit: value as 'metric' | 'imperial',
                            weight: '',
                            height: '',
                            heightFt: '',
                            heightIn: '',
                          });
                          setBmiResult(null);
                        }}
                        defaultValue={field.value}
                        className="flex items-center space-x-4"
                      >
                        <FormItem className="flex items-center space-x-2 space-y-0">
                          <FormControl>
                            <RadioGroupItem value="metric" />
                          </FormControl>
                          <Label>Metric (kg, cm)</Label>
                        </FormItem>
                        <FormItem className="flex items-center space-x-2 space-y-0">
                          <FormControl>
                            <RadioGroupItem value="imperial" />
                          </FormControl>
                          <Label>Imperial (lb, ft, in)</Label>
                        </FormItem>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="weight"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center">
                        <Weight className="mr-2 h-4 w-4" />
                        Weight ({unit === 'metric' ? 'kg' : 'lb'})
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., 70" {...field} type="number" step="0.1" suppressHydrationWarning />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {unit === 'metric' ? (
                  <FormField
                    control={form.control}
                    name="height"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center">
                          <Ruler className="mr-2 h-4 w-4" />
                          Height (cm)
                        </FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., 175" {...field} type="number" suppressHydrationWarning />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <FormField
                      control={form.control}
                      name="heightFt"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="flex items-center">
                            <Ruler className="mr-2 h-4 w-4" />
                            Height (ft)
                          </FormLabel>
                          <FormControl>
                            <Input placeholder="ft" {...field} type="number" suppressHydrationWarning />
                          </FormControl>
                           <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="heightIn"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>&nbsp;</FormLabel> {/* for alignment */}
                          <FormControl>
                            <Input placeholder="in" {...field} type="number" step="0.1" suppressHydrationWarning />
                          </FormControl>
                           <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                )}
              </div>

              <Button type="submit" className="w-full" disabled={isLoading} suppressHydrationWarning>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Calculating...
                  </>
                ) : (
                  'Calculate BMI'
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
      
      <AnimatePresence>
        {bmiResult !== null && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-8"
          >
            <BmiScale bmi={bmiResult} />
            {interpretation && (
              <Card className="bg-accent/50">
                <CardHeader>
                  <CardTitle className="text-xl">Your Result</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-foreground/90">{interpretation}</p>
                </CardContent>
              </Card>
            )}
             <Alert variant="default" className="border-accent-foreground/30 text-foreground/80">
                <Ruler className="h-4 w-4" />
                <AlertTitle className="font-semibold text-foreground">A Note on BMI</AlertTitle>
                <AlertDescription>
                  BMI is a convenient rule of thumb but has limitations. It doesn't distinguish between fat and muscle mass. For a complete health assessment, please consult a healthcare professional.
                </AlertDescription>
            </Alert>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
