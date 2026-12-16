import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { ActivityCard } from "@/components/itinerary/ActivityCard";
import type { ItineraryActivity, ScheduleConflictPair } from "@/types/itinerary";

interface ActivityTimelineProps {
  date: string;
  activities: ItineraryActivity[];
  conflicts: ScheduleConflictPair[];
  currency: string;
  canEdit: boolean;
  onEdit: (activity: ItineraryActivity) => void;
  onDelete: (activity: ItineraryActivity) => void;
  onReorder: (activityDate: string, orderedIds: string[]) => void;
}

export function ActivityTimeline({
  date,
  activities,
  conflicts,
  currency,
  canEdit,
  onEdit,
  onDelete,
  onReorder,
}: ActivityTimelineProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const conflictingIds = new Set<string>();
  for (const pair of conflicts) {
    conflictingIds.add(pair.activityA.id);
    conflictingIds.add(pair.activityB.id);
  }

  const handleDragEnd = (event: DragEndEvent) => {
    if (!canEdit) return;
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = activities.findIndex((item) => item.id === active.id);
    const newIndex = activities.findIndex((item) => item.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const reordered = arrayMove(activities, oldIndex, newIndex);
    onReorder(
      date,
      reordered.map((item) => item.id)
    );
  };

  const handleMove = (index: number, direction: "up" | "down") => {
    if (!canEdit) return;
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= activities.length) return;

    const reordered = arrayMove(activities, index, targetIndex);
    onReorder(
      date,
      reordered.map((item) => item.id)
    );
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={activities.map((a) => a.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="pt-2">
          {activities.map((activity, idx) => (
            <ActivityCard
              key={activity.id}
              activity={activity}
              currency={currency}
              canEdit={canEdit}
              index={idx}
              totalCount={activities.length}
              isConflicting={conflictingIds.has(activity.id)}
              onEdit={onEdit}
              onDelete={onDelete}
              onMove={handleMove}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}

