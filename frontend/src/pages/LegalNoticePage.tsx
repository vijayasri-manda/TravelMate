import { ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface LegalNoticePageProps {
  title: string;
}

export function LegalNoticePage({ title }: LegalNoticePageProps) {
  return (
    <div className="container py-12">
      <Card className="mx-auto max-w-2xl">
        <CardHeader>
          <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <CardTitle className="text-2xl">{title}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-muted-foreground">
          <p>
            TravelMate stores account credentials exclusively through Supabase
            Authentication and isolates private trip, itinerary, expense, and
            travel photo data using PostgreSQL Row Level Security (RLS).
          </p>
          <p>
            You remain in full control of your profile details, uploaded avatars,
            and travel records, and may update or remove them at any time from
            your profile and account settings.
          </p>
          <Button variant="outline" asChild>
            <Link to="/signup">Back to Sign Up</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

