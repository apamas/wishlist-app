import { Header } from "@/components/header";
import { Calendar } from "lucide-react";

export default function Planner() {
  return (
    <div className="min-h-screen bg-background pb-20 sm:pb-0">
      <Header />
      <main className="container px-4 py-8 md:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-semibold tracking-tight" data-testid="heading-planner">
            Planner
          </h1>
          <p className="text-muted-foreground mt-1">
            Your upcoming gift moments will appear here
          </p>
        </div>

        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="rounded-full bg-muted p-4 mb-4">
            <Calendar className="h-8 w-8 text-muted-foreground" />
          </div>
          <h2 className="text-lg font-medium mb-2">No upcoming events</h2>
          <p className="text-muted-foreground max-w-md">
            When your friends have birthdays or special occasions coming up, they'll appear here so you never miss a gift-giving moment.
          </p>
        </div>
      </main>
    </div>
  );
}
