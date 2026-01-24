import { useState, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import { Camera, Loader2, ArrowLeft, X, ChevronDown } from "lucide-react";
import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { useUpload } from "@/hooks/use-upload";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/auth-utils";
import { useLocation, Link } from "wouter";

const AVAILABLE_HOLIDAYS = [
  { id: "christmas", name: "Christmas" },
  { id: "hanukkah", name: "Hanukkah" },
  { id: "thanksgiving", name: "Thanksgiving" },
  { id: "diwali", name: "Diwali" },
  { id: "easter", name: "Easter" },
  { id: "mothers-day", name: "Mother's Day" },
  { id: "fathers-day", name: "Father's Day" },
  { id: "valentines", name: "Valentine's Day" },
  { id: "new-year", name: "New Year" },
  { id: "eid", name: "Eid" },
  { id: "lunar-new-year", name: "Lunar New Year" },
  { id: "kwanzaa", name: "Kwanzaa" },
];

interface ProfileFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  birthday: string;
}

export default function Profile() {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedHolidays, setSelectedHolidays] = useState<string[]>([]);
  const [holidaysOpen, setHolidaysOpen] = useState(false);

  const { uploadFile } = useUpload({
    onError: (error) => {
      toast({ title: "Upload failed", description: error.message, variant: "destructive" });
      setUploadingImage(false);
    },
  });

  useEffect(() => {
    if (user?.holidaysJson) {
      try {
        const holidays = JSON.parse(user.holidaysJson);
        if (Array.isArray(holidays)) {
          setSelectedHolidays(holidays);
        }
      } catch (e) {
        console.error("Failed to parse holidays JSON", e);
      }
    }
  }, [user?.holidaysJson]);

  const form = useForm<ProfileFormData>({
    defaultValues: {
      firstName: user?.firstName || "",
      lastName: user?.lastName || "",
      email: user?.email || "",
      phone: user?.phone || "",
      birthday: (user as any)?.birthday || "",
    },
  });

  const toggleHoliday = (holidayId: string) => {
    setSelectedHolidays(prev => 
      prev.includes(holidayId) 
        ? prev.filter(h => h !== holidayId) 
        : [...prev, holidayId]
    );
  };

  const removeHoliday = (holidayId: string) => {
    setSelectedHolidays(prev => prev.filter(h => h !== holidayId));
  };

  const updateProfileMutation = useMutation({
    mutationFn: async (data: ProfileFormData & { profileImageUrl?: string; holidaysJson?: string }) => {
      const payload: Record<string, any> = {};
      if (data.firstName?.trim()) payload.firstName = data.firstName.trim();
      if (data.lastName?.trim()) payload.lastName = data.lastName.trim();
      if (data.email?.trim()) payload.email = data.email.trim();
      if (data.phone?.trim()) payload.phone = data.phone.trim();
      if (data.birthday !== undefined) payload.birthday = data.birthday;
      if (data.holidaysJson !== undefined) payload.holidaysJson = data.holidaysJson;
      if (data.profileImageUrl) payload.profileImageUrl = data.profileImageUrl;
      return apiRequest("PATCH", "/api/users/profile", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({ title: "Profile updated", description: "Your changes have been saved." });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({ title: "Unauthorized", description: "Logging in again...", variant: "destructive" });
        setTimeout(() => { window.location.href = "/api/login"; }, 500);
        return;
      }
      toast({ title: "Error", description: "Failed to update profile.", variant: "destructive" });
    },
  });

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast({ title: "Invalid file", description: "Please select an image file.", variant: "destructive" });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast({ title: "File too large", description: "Image must be less than 5MB.", variant: "destructive" });
      return;
    }

    setUploadingImage(true);
    setPreviewUrl(URL.createObjectURL(file));

    const result = await uploadFile(file);
    if (result) {
      await updateProfileMutation.mutateAsync({ 
        ...form.getValues(), 
        profileImageUrl: result.objectPath 
      });
    }
    setUploadingImage(false);
  }

  function onSubmit(values: ProfileFormData) {
    updateProfileMutation.mutate({
      ...values,
      holidaysJson: JSON.stringify(selectedHolidays),
    });
  }

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!user) {
    setLocation("/");
    return null;
  }

  const displayName = user.firstName && user.lastName 
    ? `${user.firstName} ${user.lastName}` 
    : user.firstName || user.email || "User";
  
  const initials = displayName.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
  const currentImageUrl = previewUrl || user.profileImageUrl || null;

  return (
    <div className="min-h-screen bg-background pb-20 sm:pb-0">
      <Header />
      <main className="container max-w-lg py-8 px-4">
        <Link href="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>

        <Card>
          <CardHeader className="text-center">
            <div className="relative mx-auto mb-4">
              <Avatar className="h-24 w-24">
                <AvatarImage src={currentImageUrl || undefined} alt={displayName} />
                <AvatarFallback className="text-2xl bg-primary/10 text-primary">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <Button
                size="icon"
                variant="secondary"
                className="absolute bottom-0 right-0 h-8 w-8 rounded-full"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingImage}
                data-testid="button-upload-photo"
              >
                {uploadingImage ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Camera className="h-4 w-4" />
                )}
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageUpload}
                data-testid="input-profile-image"
              />
            </div>
            <CardTitle className="text-2xl">Edit Profile</CardTitle>
            <CardDescription>
              Update your profile information
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name</Label>
                  <Input
                    id="firstName"
                    placeholder="John"
                    {...form.register("firstName")}
                    data-testid="input-first-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input
                    id="lastName"
                    placeholder="Doe"
                    {...form.register("lastName")}
                    data-testid="input-last-name"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="john@example.com"
                  {...form.register("email")}
                  data-testid="input-email"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="+1 (555) 123-4567"
                  {...form.register("phone")}
                  data-testid="input-phone"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="birthday">Birthday</Label>
                <Input
                  id="birthday"
                  type="date"
                  {...form.register("birthday")}
                  data-testid="input-birthday"
                />
              </div>

              <div className="space-y-2">
                <Label>Preferred Holidays</Label>
                <Popover open={holidaysOpen} onOpenChange={setHolidaysOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={holidaysOpen}
                      className="w-full justify-between font-normal"
                      data-testid="button-holidays-dropdown"
                    >
                      {selectedHolidays.length === 0 
                        ? "Select holidays..." 
                        : `${selectedHolidays.length} holiday${selectedHolidays.length > 1 ? 's' : ''} selected`
                      }
                      <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-full p-2" align="start">
                    <div className="grid gap-1">
                      {AVAILABLE_HOLIDAYS.map((holiday) => (
                        <Button
                          key={holiday.id}
                          variant={selectedHolidays.includes(holiday.id) ? "secondary" : "ghost"}
                          className="justify-start"
                          onClick={() => toggleHoliday(holiday.id)}
                          data-testid={`holiday-option-${holiday.id}`}
                        >
                          {holiday.name}
                        </Button>
                      ))}
                    </div>
                  </PopoverContent>
                </Popover>
                {selectedHolidays.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {selectedHolidays.map((holidayId) => {
                      const holiday = AVAILABLE_HOLIDAYS.find(h => h.id === holidayId);
                      return holiday ? (
                        <Badge 
                          key={holiday.id} 
                          variant="secondary"
                          className="pr-1"
                          data-testid={`holiday-badge-${holiday.id}`}
                        >
                          {holiday.name}
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-4 w-4 ml-1 hover:bg-transparent"
                            onClick={() => removeHoliday(holiday.id)}
                            data-testid={`holiday-remove-${holiday.id}`}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </Badge>
                      ) : null;
                    })}
                  </div>
                )}
              </div>

              <Button 
                type="submit" 
                className="w-full" 
                disabled={updateProfileMutation.isPending}
                data-testid="button-save-profile"
              >
                {updateProfileMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save Changes"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
