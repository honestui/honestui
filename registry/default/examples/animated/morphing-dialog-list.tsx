"use client";

import {
  MorphingDialog,
  MorphingDialogClose,
  MorphingDialogContainer,
  MorphingDialogContent,
  MorphingDialogDescription,
  MorphingDialogSubtitle,
  MorphingDialogTitle,
  MorphingDialogTrigger,
} from "@/registry/default/animated/morphing-dialog";

const trips = [
  {
    title: "Weekend in Columbus",
    dates: "September 12 to 14",
    notes: [
      "Friday: check in at 4 PM, dinner in German Village.",
      "Saturday: stadium tour at 10 AM, kickoff at 3:30 PM.",
      "Sunday: breakfast at North Market, train home at 1 PM.",
    ],
  },
  {
    title: "Design week in Pittsburgh",
    dates: "October 3 to 7",
    notes: [
      "Monday: talks at the Carnegie Library.",
      "Wednesday: studio visits, then the incline at sunset.",
      "Friday: closing session at noon.",
    ],
  },
];

export default function MorphingDialogList() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      {trips.map((trip) => (
        <MorphingDialog key={trip.title}>
          <MorphingDialogTrigger className="w-full p-4">
            <MorphingDialogTitle className="text-sm">{trip.title}</MorphingDialogTitle>
            <MorphingDialogSubtitle>{trip.dates}</MorphingDialogSubtitle>
          </MorphingDialogTrigger>
          <MorphingDialogContainer>
            <MorphingDialogContent className="max-w-sm p-6">
              <MorphingDialogTitle className="pr-8 text-lg">{trip.title}</MorphingDialogTitle>
              <MorphingDialogSubtitle>{trip.dates}</MorphingDialogSubtitle>
              <MorphingDialogDescription className="mt-4">
                <ul className="flex flex-col gap-2">
                  {trip.notes.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
              </MorphingDialogDescription>
              <MorphingDialogClose />
            </MorphingDialogContent>
          </MorphingDialogContainer>
        </MorphingDialog>
      ))}
    </div>
  );
}
