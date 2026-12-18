"use client";

import { useState } from "react";
import {
  IconArrowRight,
  IconChevronLeft,
  IconChevronRight,
  IconListCheck,
  IconPrinter,
  IconRuler2,
} from "@tabler/icons-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ProgressSegments } from "@/components/patterns/progress-segments";
import { BuyNeedsDialog } from "@/components/patterns/buy-needs";
import { loadNeedsOrder } from "@/lib/needs-order";
import { useGetNeeds } from "@/components/patterns/needs-picker";
import { PatternNeeds } from "@/components/patterns/pattern-needs";
import { Panel, PanelRow } from "@/components/patterns/panel";
import { PanelSheet } from "@/components/patterns/panel-sheet";
import { SizePicker } from "@/components/patterns/size-picker";
import { standardSizes } from "@/lib/data";
import { isWorn, loadSavedSize, sizeLabel } from "@/lib/sizes";
import type { Garment, StandardSize, UserMeasurements } from "@/lib/types";

const fieldLabels: Record<keyof UserMeasurements, string> = {
  bust: "Bust",
  waist: "Waist",
  hips: "Hips",
  height: "Height",
  inseam: "Inseam",
};

const printHrefFor = (garment: Garment, size: StandardSize | null) =>
  garment.patternPdf ??
  `/garment/${garment.id}/pattern?print=true${size ? `&size=${size}` : ""}`;

/**
 * What the pattern needs, the same list as on its page, in the size chosen. Get what's missing opens the same
 * dialog as when buying the pattern, straight at choosing (the pattern is yours), then the wizard and checkout.
 */
function NeedsPanel({
  garment,
  size,
}: {
  garment: Garment;
  size: StandardSize | null;
}) {
  const [open, setOpen] = useState(false);
  const getNeeds = useGetNeeds(garment.id);
  return (
    <>
      <PatternNeeds
        garment={garment}
        size={size}
        action={
          <Button
            variant="ghost"
            size="sm"
            disabled={!size}
            onClick={() => setOpen(true)}
          >
            Get what’s missing
          </Button>
        }
      />
      {size && (
        <BuyNeedsDialog
          key={open ? "open" : "closed"}
          owned
          ordered={open ? loadNeedsOrder(garment.id) : null}
          garment={garment}
          open={open}
          onOpenChange={setOpen}
          initialSize={size}
          onContinue={getNeeds}
        />
      )}
    </>
  );
}

/** The pattern to print, and (before step 1) the box that says it's done */
function PatternPanel({
  garment,
  size,
  printed,
}: {
  garment: Garment;
  size: StandardSize | null;
  printed?: { value: boolean; onChange: (v: boolean) => void };
}) {
  return (
    <Panel
      glass
      label="Your pattern"
      description="Print it at 100%, then cut out the pieces."
    >
      <div className="flex flex-col gap-4">
        <div>
          <Button
            variant="outline"
            nativeButton={false}
            render={
              <a
                href={printHrefFor(garment, size)}
                target="_blank"
                rel="noopener"
              />
            }
          >
            <IconPrinter data-icon="inline-start" />
            Print the pattern
          </Button>
        </div>
        {printed && (
          <label className="flex cursor-pointer items-center gap-3 text-sm">
            <Checkbox
              checked={printed.value}
              onCheckedChange={(c) => printed.onChange(c === true)}
            />
            It’s printed
          </label>
        )}
      </div>
    </Panel>
  );
}

const STEPS = ["size", "needs", "print"] as const;
type SetupStep = (typeof STEPS)[number];
const titles: Record<SetupStep, string> = {
  size: "Choose your size",
  needs: "What you need",
  print: "Print your pattern",
};

/**
 * The first thing a guide shows, the same wherever Start sewing was pressed: a dialog over the guide, one thing at a
 * time, with the same progress line as the wizard. 1 the size, 2 what you need (Get what's missing opens the buy
 * dialog), 3 the pattern printed, then Start sewing. Closing it goes back to the pattern.
 */
export default function GuideSetup({
  garment,
  initialSize,
  onStart,
  onClose,
}: {
  garment: Garment;
  /** A size already chosen, such as for a shopping list; otherwise your profile's, for clothes only */
  initialSize?: StandardSize | null;
  onStart: (size: StandardSize) => void;
  onClose: () => void;
}) {
  const worn = isWorn(garment);
  const profile = worn ? loadSavedSize() : null;
  const pick = (s: StandardSize | null | undefined) =>
    s && garment.sizes.includes(s) ? s : null;
  const [size, setSize] = useState<StandardSize | null>(
    pick(initialSize) ?? pick(profile),
  );
  const [printed, setPrinted] = useState(false);
  // A welcome first, then the three steps
  const [welcomed, setWelcomed] = useState(false);
  const [step, setStep] = useState<SetupStep>("size");
  const [buyOpen, setBuyOpen] = useState(false);
  const getNeeds = useGetNeeds(garment.id);
  const at = STEPS.indexOf(step);
  const chart: (keyof UserMeasurements)[] =
    garment.category === "Bottoms"
      ? ["waist", "hips", "inseam"]
      : ["bust", "waist", "hips"];

  return (
    <>
      <Dialog open onOpenChange={(o) => !o && onClose()}>
        <DialogContent className="setup-dialog flex flex-col gap-4">
          {!welcomed ? (
            <>
              <DialogHeader className="pr-10">
                <DialogTitle>
                  Time to sew the{" "}
                  <em className="display-italic">{garment.name}</em>
                </DialogTitle>
                <DialogDescription>
                  Three things first, then the guide takes you through it one
                  step at a time.
                </DialogDescription>
              </DialogHeader>
              <div className="-mx-1 flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-1">
                <PanelRow
                  leading={<SetupBubble Icon={IconRuler2} />}
                  title="Choose your size"
                  detail="The amounts and steps follow it."
                />
                <PanelRow
                  leading={<SetupBubble Icon={IconListCheck} />}
                  title="Check what you need"
                  detail="Get anything missing from the shop."
                />
                <PanelRow
                  leading={<SetupBubble Icon={IconPrinter} />}
                  title="Print your pattern"
                  detail="At 100%, ready to cut out."
                />
              </div>
              <footer className="flex flex-col gap-3 divider-top pt-4">
                <Button
                  size="lg"
                  className="w-full"
                  onClick={() => setWelcomed(true)}
                >
                  Get started
                  <IconArrowRight data-icon="inline-end" />
                </Button>
              </footer>
            </>
          ) : (
            <>
              {/* The step's title, as on the guide's card */}
              <DialogHeader className="pr-10">
                <DialogTitle>{titles[step]}</DialogTitle>
                {/* Only what the step needs said: the size needs nothing */}
                {step === "needs" && size && (
                  <DialogDescription>
                    Amounts are for size {sizeLabel(size, garment)}.
                  </DialogDescription>
                )}
                {step === "print" && (
                  <DialogDescription>
                    Print it at 100%, then cut out the pieces.
                  </DialogDescription>
                )}
              </DialogHeader>

              <div className="-mx-1 min-h-0 flex-1 overflow-y-auto px-1">
                {/* The size in the middle of the room: the letters, then what that size comes out as (a bag's
                    measurements, or the body measurements for clothes), always in the same place so nothing jumps */}
                {step === "size" && (
                  <div className="flex min-h-full flex-col justify-center gap-6 py-4">
                    <SizePicker
                      sizes={garment.sizes}
                      value={size}
                      onValueChange={setSize}
                    />
                    <div className="flex min-h-24 flex-col items-center justify-center gap-3 text-center">
                      {size && worn && (
                        <dl className="grid w-full grid-cols-3 gap-2">
                          {chart.map((f) => (
                            <div
                              key={f}
                              className="flex flex-col gap-1 rounded-(--control-radius) bg-card px-3 py-3"
                            >
                              <dt className="text-xs text-muted-foreground">
                                {fieldLabels[f]}
                              </dt>
                              <dd className="title-sm whitespace-nowrap tabular-nums">
                                {standardSizes[size][f]} cm
                              </dd>
                            </div>
                          ))}
                        </dl>
                      )}
                      {size && !worn && garment.sizeDetails?.[size] && (
                        <div className="flex flex-col gap-1">
                          <p className="eyebrow text-muted-foreground">
                            Finished size
                          </p>
                          <p className="title-lg tabular-nums">
                            {garment.sizeDetails[size]}
                          </p>
                        </div>
                      )}
                      {/* Chosen from your profile: said, never chosen silently */}
                      {worn && size && size === profile && (
                        <p className="text-sm text-muted-foreground">
                          {size} is the size on your profile.
                        </p>
                      )}
                    </div>
                  </div>
                )}
                {step === "needs" && (
                  <PatternNeeds bare garment={garment} size={size} />
                )}
                {step === "print" && (
                  <div className="flex flex-col gap-4">
                    <div>
                      <Button
                        variant="outline"
                        nativeButton={false}
                        render={
                          <a
                            href={printHrefFor(garment, size)}
                            target="_blank"
                            rel="noopener"
                          />
                        }
                      >
                        <IconPrinter data-icon="inline-start" />
                        Print the pattern
                      </Button>
                    </div>
                    <label className="flex cursor-pointer items-center gap-3 text-sm">
                      <Checkbox
                        checked={printed}
                        onCheckedChange={(c) => setPrinted(c === true)}
                      />
                      It’s printed
                    </label>
                  </div>
                )}
              </div>

              {/* As the foot of the guide's step card: the line, then ‹ the one action › */}
              <footer className="flex flex-col gap-3 divider-top pt-4">
                <ProgressSegments
                  animateId="setup"
                  label="Before you start"
                  valueText={`Step ${at + 1} of ${STEPS.length}`}
                  segments={STEPS.map((s, i) => ({
                    key: s,
                    size: 1,
                    done: i < at ? 1 : 0,
                    current: i === at,
                  }))}
                />
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() =>
                      at === 0 ? setWelcomed(false) : setStep(STEPS[at - 1])
                    }
                    aria-label="Back"
                  >
                    <IconChevronLeft />
                  </Button>
                  {/* What you need: getting what's missing beside going on, the two choices of the step */}
                  {step === "needs" && (
                    <Button
                      variant="outline"
                      size="lg"
                      className="flex-1"
                      onClick={() => setBuyOpen(true)}
                    >
                      Get what’s missing
                    </Button>
                  )}
                  {step === "print" ? (
                    <Button
                      size="lg"
                      className="flex-1"
                      disabled={!size || !printed}
                      onClick={() => size && printed && onStart(size)}
                    >
                      Start sewing
                      <IconArrowRight data-icon="inline-end" />
                    </Button>
                  ) : (
                    <Button
                      size="lg"
                      className="flex-1"
                      disabled={!size}
                      onClick={() => setStep(STEPS[at + 1])}
                    >
                      Continue
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setStep(STEPS[at + 1])}
                    disabled={step === "print" || !size}
                    aria-label="Next"
                  >
                    <IconChevronRight />
                  </Button>
                </div>
              </footer>
            </>
          )}
        </DialogContent>
      </Dialog>
      {size && (
        <BuyNeedsDialog
          key={buyOpen ? "open" : "closed"}
          owned
          ordered={buyOpen ? loadNeedsOrder(garment.id) : null}
          garment={garment}
          open={buyOpen}
          onOpenChange={setBuyOpen}
          initialSize={size}
          onContinue={getNeeds}
        />
      )}
    </>
  );
}

/**
 * The same as Before you start, from inside the guide (Details in the top bar): the size you're sewing (Change opens
 * the size choice, which says what would be lost), what you need, and the pattern to print again.
 */
export function GuideDetails({
  garment,
  size,
  open,
  onOpenChange,
  onChangeSize,
}: {
  garment: Garment;
  size: StandardSize;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onChangeSize: () => void;
}) {
  return (
    <PanelSheet open={open} onOpenChange={onOpenChange} title="Details">
      <div className="container-body flex min-h-0 flex-1 flex-col gap-(--grid-gutter) overflow-y-auto">
        <Panel
          glass
          label="Size"
          action={
            <Button variant="outline" size="sm" onClick={onChangeSize}>
              Change
            </Button>
          }
        >
          <p className="title-md tabular-nums">
            {sizeLabel(size, garment)}
            {garment.sizeDetails?.[size] && (
              <span className="text-sm text-muted-foreground">
                {" "}
                · {garment.sizeDetails[size]}
              </span>
            )}
          </p>
        </Panel>
        <NeedsPanel garment={garment} size={size} />
        <PatternPanel garment={garment} size={size} />
      </div>
    </PanelSheet>
  );
}

/** A step's picture in a round bubble, as in a row */
function SetupBubble({
  Icon,
}: {
  Icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <span aria-hidden className="icon-bubble size-8">
      <Icon className="size-5" />
    </span>
  );
}
