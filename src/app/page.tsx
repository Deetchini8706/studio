import BmiCalculator from '@/components/bmi-calculator';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 sm:p-8 md:p-12">
      <div className="w-full max-w-2xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold font-headline text-foreground">
            BMI Insights
          </h1>
          <p className="text-muted-foreground mt-2 max-w-md mx-auto">
            An interactive tool to calculate your Body Mass Index and understand
            what it means for your health.
          </p>
        </header>
        <BmiCalculator />
      </div>
    </main>
  );
}
