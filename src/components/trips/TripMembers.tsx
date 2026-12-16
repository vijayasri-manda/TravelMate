import { zodResolver } from "@hookform/resolvers/zod";
import { Crown, Loader2, Shield, Trash2, UserPlus, Users } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { ErrorMessage } from "@/components/common/ErrorMessage";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useTripMembers } from "@/hooks/useTripMembers";
import {
  addTripMemberSchema,
  type AddTripMemberFormValues,
} from "@/schemas/tripSchemas";
import type { TripMemberWithProfile } from "@/types/trip";
import { mapAuthError } from "@/utils/errorMapper";

interface TripMembersProps {
  tripId: string;
  isOwner: boolean;
}

export function TripMembers({ tripId, isOwner }: TripMembersProps) {
  const {
    members,
    isLoading,
    error,
    refetch,
    addMember,
    isAddingMember,
    updateMemberRole,
    isUpdatingRole,
    removeMember,
    isRemovingMember,
  } = useTripMembers(tripId);

  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [memberToRemove, setMemberToRemove] =
    useState<TripMemberWithProfile | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AddTripMemberFormValues>({
    resolver: zodResolver(addTripMemberSchema),
    defaultValues: {
      identifier: "",
      role: "viewer",
    },
  });

  const onAddMember = async (values: AddTripMemberFormValues) => {
    setActionError(null);
    setActionSuccess(null);

    try {
      const added = await addMember({
        identifier: values.identifier,
        role: values.role,
      });
      reset();
      setActionSuccess(
        `Added ${added.full_name} as ${added.role} to this trip.`
      );
    } catch (err) {
      setActionError(mapAuthError(err));
    }
  };

  const handleRoleChange = async (
    member: TripMemberWithProfile,
    nextRole: "editor" | "viewer"
  ) => {
    setActionError(null);
    setActionSuccess(null);
    try {
      await updateMemberRole({ memberId: member.id, role: nextRole });
      setActionSuccess(`Updated ${member.full_name}'s role to ${nextRole}.`);
    } catch (err) {
      setActionError(mapAuthError(err));
    }
  };

  const handleConfirmRemove = async () => {
    if (!memberToRemove) return;
    setActionError(null);
    setActionSuccess(null);
    try {
      await removeMember(memberToRemove.id);
      setActionSuccess(`Removed ${memberToRemove.full_name} from the trip.`);
      setMemberToRemove(null);
    } catch (err) {
      setActionError(mapAuthError(err));
    }
  };

  const owners = members.filter((m) => m.role === "owner");
  const collaborators = members.filter((m) => m.role !== "owner");

  return (
    <div className="space-y-6">
      {isOwner && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <UserPlus className="h-5 w-5 text-primary" aria-hidden="true" />
              Add Registered Traveller
            </CardTitle>
            <CardDescription>
              Add an existing TravelMate user by their registered email address
              or @username.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={handleSubmit(onAddMember)}
              className="space-y-3"
              noValidate
            >
              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="flex-1 space-y-1">
                  <Input
                    placeholder="traveler@example.com or @username"
                    aria-label="Member email or username"
                    {...register("identifier")}
                  />
                  {errors.identifier && (
                    <p className="text-xs text-destructive">
                      {errors.identifier.message}
                    </p>
                  )}
                </div>

                <select
                  aria-label="Member role"
                  className="h-10 rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  {...register("role")}
                >
                  <option value="viewer">Viewer (Read-only)</option>
                  <option value="editor">Editor (Collaborative)</option>
                </select>

                <Button type="submit" variant="accent" disabled={isAddingMember}>
                  {isAddingMember ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Adding...
                    </>
                  ) : (
                    <>
                      <UserPlus className="h-4 w-4" aria-hidden="true" />
                      Add Member
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <ErrorMessage message={actionError} />
      <ErrorMessage variant="success" message={actionSuccess} />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Users className="h-5 w-5 text-secondary" aria-hidden="true" />
            Trip Participants ({members.length})
          </CardTitle>
          <CardDescription>
            {isOwner
              ? "Only you (the trip owner) can manage roles, edit trip-level settings, or delete this trip."
              : "You are viewing the participants list. Only the trip owner can manage memberships."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {isLoading ? (
            <LoadingSpinner label="Loading trip members..." />
          ) : error ? (
            <ErrorState
              title="Unable to load members"
              message={mapAuthError(error)}
              onRetry={() => void refetch()}
            />
          ) : (
            <>
              {/* Trip Owner Section */}
              <div className="space-y-2">
                <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Trip Owner
                </h4>
                {owners.map((owner) => (
                  <div
                    key={owner.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-primary/20 bg-primary/[0.04] p-3.5"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-primary/15 text-sm font-bold text-primary">
                        {owner.avatar_url ? (
                          <img
                            src={owner.avatar_url}
                            alt={owner.full_name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          owner.full_name.slice(0, 2).toUpperCase()
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-semibold">{owner.full_name}</p>
                        <p className="text-xs text-muted-foreground">
                          {owner.username ? `@${owner.username}` : "Trip Creator"}
                        </p>
                      </div>
                    </div>
                    <Badge variant="default">
                      <Crown className="h-3 w-3" aria-hidden="true" />
                      Owner
                    </Badge>
                  </div>
                ))}
              </div>

              {/* Collaborators Section */}
              <div className="space-y-2">
                <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Group Travellers ({collaborators.length})
                </h4>
                {collaborators.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">
                    No group members added yet.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {collaborators.map((member) => (
                      <div
                        key={member.id}
                        className="flex flex-col justify-between gap-3 rounded-xl border border-border p-3.5 sm:flex-row sm:items-center"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-secondary/15 text-sm font-bold text-secondary">
                            {member.avatar_url ? (
                              <img
                                src={member.avatar_url}
                                alt={member.full_name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              member.full_name.slice(0, 2).toUpperCase()
                            )}
                          </div>
                          <div>
                            <p className="text-sm font-semibold">
                              {member.full_name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {member.username
                                ? `@${member.username}`
                                : "Registered Traveller"}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          {isOwner ? (
                            <>
                              <select
                                aria-label={`Role for ${member.full_name}`}
                                value={member.role}
                                disabled={isUpdatingRole}
                                onChange={(e) =>
                                  void handleRoleChange(
                                    member,
                                    e.target.value as "editor" | "viewer"
                                  )
                                }
                                className="h-9 rounded-lg border border-input bg-background px-2.5 text-xs font-medium"
                              >
                                <option value="viewer">Viewer</option>
                                <option value="editor">Editor</option>
                              </select>

                              <Button
                                type="button"
                                size="icon"
                                variant="ghost"
                                aria-label={`Remove ${member.full_name}`}
                                onClick={() => setMemberToRemove(member)}
                              >
                                <Trash2
                                  className="h-4 w-4 text-destructive"
                                  aria-hidden="true"
                                />
                              </Button>
                            </>
                          ) : (
                            <Badge variant="outline">
                              <Shield className="h-3 w-3" aria-hidden="true" />
                              {member.role}
                            </Badge>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <ConfirmDialog
        open={Boolean(memberToRemove)}
        title="Remove Trip Member"
        description={`Remove ${memberToRemove?.full_name ?? "this member"} from the trip? They will immediately lose access to this private trip.`}
        confirmLabel="Remove Member"
        isPending={isRemovingMember}
        onCancel={() => setMemberToRemove(null)}
        onConfirm={() => void handleConfirmRemove()}
      />
    </div>
  );
}

