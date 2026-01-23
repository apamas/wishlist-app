import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Gift, Users, Leaf, Calendar, UserPlus, PartyPopper, ChevronRight, ChevronLeft, Loader2, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/auth-utils";

const AVAILABLE_HOLIDAYS = [
  { id: "christmas", name: "Christmas", month: 12, day: 25 },
  { id: "valentines", name: "Valentine's Day", month: 2, day: 14 },
  { id: "mothers_day", name: "Mother's Day", month: 5, day: 11 },
  { id: "fathers_day", name: "Father's Day", month: 6, day: 15 },
  { id: "thanksgiving", name: "Thanksgiving", month: 11, day: 27 },
  { id: "easter", name: "Easter", month: 4, day: 20 },
  { id: "hanukkah", name: "Hanukkah", month: 12, day: 14 },
  { id: "diwali", name: "Diwali", month: 10, day: 20 },
  { id: "new_year", name: "New Year's Day", month: 1, day: 1 },
];

const RELATIONSHIP_OPTIONS = [
  "Partner",
  "Parent",
  "Child",
  "Sibling",
  "Friend",
  "Grandparent",
  "Aunt/Uncle",
  "Cousin",
  "Colleague",
  "Other"
];

interface PersonToAdd {
  name: string;
  birthday: string;
  relationship: string;
}

export default function Onboarding() {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [step, setStep] = useState(0);
  const [selectedHolidays, setSelectedHolidays] = useState<string[]>([]);
  const [peopleToAdd, setPeopleToAdd] = useState<PersonToAdd[]>([]);
  const [currentPerson, setCurrentPerson] = useState<PersonToAdd>({ name: "", birthday: "", relationship: "" });

  const addPersonMutation = useMutation({
    mutationFn: async (person: PersonToAdd) => {
      return apiRequest("POST", "/api/people", person);
    },
  });

  const completeOnboardingMutation = useMutation({
    mutationFn: async () => {
      for (const person of peopleToAdd) {
        await apiRequest("POST", "/api/people", person);
      }
      return apiRequest("POST", "/api/users/onboarding/complete", {
        holidays: selectedHolidays,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({ title: "Welcome!", description: "You're all set to start planning gifts!" });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({ title: "Session expired", description: "Please log in again.", variant: "destructive" });
        setTimeout(() => { window.location.href = "/api/login"; }, 500);
        return;
      }
      toast({ title: "Error", description: "Something went wrong. Please try again.", variant: "destructive" });
    },
  });

  const totalSteps = 6;
  const progress = ((step + 1) / totalSteps) * 100;

  const canGoNext = () => {
    return true;
  };

  const goNext = () => {
    if (step < totalSteps - 1) {
      setStep(step + 1);
    }
  };

  const goBack = () => {
    if (step > 0) {
      setStep(step - 1);
    }
  };

  const toggleHoliday = (holidayId: string) => {
    setSelectedHolidays(prev =>
      prev.includes(holidayId)
        ? prev.filter(id => id !== holidayId)
        : [...prev, holidayId]
    );
  };

  const addPerson = () => {
    if (currentPerson.name.trim()) {
      setPeopleToAdd([...peopleToAdd, { ...currentPerson, name: currentPerson.name.trim() }]);
      setCurrentPerson({ name: "", birthday: "", relationship: "" });
    }
  };

  const removePerson = (index: number) => {
    setPeopleToAdd(peopleToAdd.filter((_, i) => i !== index));
  };

  const handleComplete = () => {
    completeOnboardingMutation.mutate();
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const renderStep = () => {
    switch (step) {
      case 0:
        return (
          <div className="text-center space-y-6">
            <div className="mx-auto h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center">
              <Gift className="h-10 w-10 text-primary" />
            </div>
            <div className="space-y-3">
              <h1 className="text-2xl font-semibold tracking-tight">Welcome to Wishlist</h1>
              <p className="text-muted-foreground text-base leading-relaxed max-w-sm mx-auto">
                Never forget a birthday or miss the perfect gift again. Let's set up your gift-giving calendar.
              </p>
            </div>
          </div>
        );

      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center space-y-3">
              <h2 className="text-xl font-semibold tracking-tight">How It Works</h2>
              <p className="text-muted-foreground text-sm">Three simple steps to thoughtful gifting</p>
            </div>
            <div className="space-y-4">
              <div className="flex items-start gap-4 p-4 rounded-lg bg-muted/50">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <Calendar className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium text-sm">Set Important Dates</h3>
                  <p className="text-muted-foreground text-sm">Add birthdays and holidays you want to remember</p>
                </div>
              </div>
              <div className="flex items-start gap-4 p-4 rounded-lg bg-muted/50">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <Users className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium text-sm">Connect with Friends</h3>
                  <p className="text-muted-foreground text-sm">See their wishlists and coordinate gifts</p>
                </div>
              </div>
              <div className="flex items-start gap-4 p-4 rounded-lg bg-muted/50">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <Gift className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium text-sm">Plan Perfect Gifts</h3>
                  <p className="text-muted-foreground text-sm">Get reminders and never give duplicate gifts</p>
                </div>
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center space-y-3">
              <div className="mx-auto h-16 w-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                <Leaf className="h-8 w-8 text-green-600 dark:text-green-400" />
              </div>
              <h2 className="text-xl font-semibold tracking-tight">Sustainable Gifting</h2>
              <p className="text-muted-foreground text-sm max-w-sm mx-auto">
                We'll show you sustainability insights for items on wishlists, helping you make eco-friendly choices.
              </p>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-3 p-3 rounded-lg border">
                <div className="h-3 w-3 rounded-full bg-green-500"></div>
                <span>Low impact items like experiences or second-hand goods</span>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-lg border">
                <div className="h-3 w-3 rounded-full bg-yellow-500"></div>
                <span>Medium impact with suggestions for alternatives</span>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-lg border">
                <div className="h-3 w-3 rounded-full bg-red-500"></div>
                <span>Higher impact items with eco-friendly options</span>
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center space-y-3">
              <h2 className="text-xl font-semibold tracking-tight">Select Your Holidays</h2>
              <p className="text-muted-foreground text-sm">Choose holidays you celebrate and want gift reminders for</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {AVAILABLE_HOLIDAYS.map((holiday) => (
                <button
                  key={holiday.id}
                  onClick={() => toggleHoliday(holiday.id)}
                  className={`p-3 rounded-lg border text-left text-sm transition-colors ${
                    selectedHolidays.includes(holiday.id)
                      ? "border-primary bg-primary/5 text-foreground"
                      : "border-border hover-elevate"
                  }`}
                  data-testid={`holiday-${holiday.id}`}
                >
                  <span className="font-medium">{holiday.name}</span>
                </button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground text-center">
              You can always change these later in Settings
            </p>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="text-center space-y-3">
              <div className="mx-auto h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                <UserPlus className="h-8 w-8 text-primary" />
              </div>
              <h2 className="text-xl font-semibold tracking-tight">Add Your First Person</h2>
              <p className="text-muted-foreground text-sm">Who do you want to remember to buy gifts for?</p>
            </div>

            {peopleToAdd.length > 0 && (
              <div className="space-y-2">
                {peopleToAdd.map((person, index) => (
                  <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <div>
                      <span className="font-medium text-sm">{person.name}</span>
                      {person.relationship && (
                        <span className="text-muted-foreground text-sm ml-2">({person.relationship})</span>
                      )}
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => removePerson(index)}
                      data-testid={`remove-person-${index}`}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}

            <Card>
              <CardContent className="pt-4 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="person-name">Name</Label>
                  <Input
                    id="person-name"
                    placeholder="e.g., Mom, Dad, Best friend"
                    value={currentPerson.name}
                    onChange={(e) => setCurrentPerson({ ...currentPerson, name: e.target.value })}
                    data-testid="input-person-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="person-birthday">Birthday (optional)</Label>
                  <Input
                    id="person-birthday"
                    type="date"
                    value={currentPerson.birthday}
                    onChange={(e) => setCurrentPerson({ ...currentPerson, birthday: e.target.value })}
                    data-testid="input-person-birthday"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="person-relationship">Relationship (optional)</Label>
                  <Select
                    value={currentPerson.relationship}
                    onValueChange={(value) => setCurrentPerson({ ...currentPerson, relationship: value })}
                  >
                    <SelectTrigger data-testid="select-relationship">
                      <SelectValue placeholder="Select relationship" />
                    </SelectTrigger>
                    <SelectContent>
                      {RELATIONSHIP_OPTIONS.map((rel) => (
                        <SelectItem key={rel} value={rel}>{rel}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={addPerson}
                  disabled={!currentPerson.name.trim()}
                  data-testid="button-add-person"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Person
                </Button>
              </CardContent>
            </Card>

            <p className="text-xs text-muted-foreground text-center">
              You can skip this and add people later
            </p>
          </div>
        );

      case 5:
        return (
          <div className="text-center space-y-6">
            <div className="mx-auto h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center">
              <PartyPopper className="h-10 w-10 text-primary" />
            </div>
            <div className="space-y-3">
              <h1 className="text-2xl font-semibold tracking-tight">You're All Set!</h1>
              <p className="text-muted-foreground text-base leading-relaxed max-w-sm mx-auto">
                Your gift-giving calendar is ready. Start exploring and never miss an important occasion.
              </p>
            </div>
            <div className="space-y-2 text-sm text-left max-w-xs mx-auto">
              {selectedHolidays.length > 0 && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>{selectedHolidays.length} holidays selected</span>
                </div>
              )}
              {peopleToAdd.length > 0 && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Users className="h-4 w-4" />
                  <span>{peopleToAdd.length} people added</span>
                </div>
              )}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="h-1 bg-muted">
        <div
          className="h-full bg-primary transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      <main className="flex-1 flex flex-col container max-w-md py-8 px-4">
        <div className="flex-1 flex flex-col justify-center">
          {renderStep()}
        </div>

        <div className="pt-8 space-y-3">
          {step === totalSteps - 1 ? (
            <Button
              className="w-full"
              size="lg"
              onClick={handleComplete}
              disabled={completeOnboardingMutation.isPending}
              data-testid="button-complete-onboarding"
            >
              {completeOnboardingMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Setting up...
                </>
              ) : (
                "Get Started"
              )}
            </Button>
          ) : (
            <Button
              className="w-full"
              size="lg"
              onClick={goNext}
              data-testid="button-next"
            >
              Continue
              <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          )}

          {step > 0 && step < totalSteps - 1 && (
            <Button
              variant="ghost"
              className="w-full"
              onClick={goBack}
              data-testid="button-back"
            >
              <ChevronLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
          )}

          {step === 0 && (
            <Button
              variant="ghost"
              className="w-full text-muted-foreground"
              onClick={handleComplete}
              disabled={completeOnboardingMutation.isPending}
              data-testid="button-skip-onboarding"
            >
              Skip for now
            </Button>
          )}
        </div>
      </main>
    </div>
  );
}
