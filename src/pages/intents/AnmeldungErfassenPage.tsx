/**
 * Anmeldung erfassen — 6-Schritt-Wizard (Workshop-Anmeldung vor Ort oder per Telefon).
 * Steps: 1) Kommenden Workshop wählen (Plätze) → 2) Name & E-Mail → 3) Mitglied? → 4) Zahlung vor Ort (nur Nicht-Mitglieder)
 *        → 5) Einweisungsdatum (nur bei Sicherheitseinweisung) → 6) Prüfen & anlegen.
 * Reads: workshops, anmeldungen (Platzzähler). Writes: anmeldungen (via useAnmeldungErfassenFlow).
 * Composes: IntentWizardShell, EntitySelectStep, Bound, StepNav, BudgetTracker, SummaryStep, SuccessStep.
 */
import { useRef, useState } from 'react';
import { parseISO, format } from 'date-fns';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { Bound } from '@/components/blocks/Bound';
import { StepNav } from '@/components/blocks/StepNav';
import { BudgetTracker } from '@/components/blocks/BudgetTracker';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { fieldText, fieldDate, fieldNumber, fieldRef, refFilter, useRecordCount } from '@/lib/journey';
import { useAnmeldungErfassenFlow } from '@/lib/journey/flows/AnmeldungErfassen';
import { tx } from '@/i18n';

function whenText(iso: string | null): string {
  if (!iso) return '';
  try {
    return format(parseISO(iso), 'dd.MM.yyyy HH:mm');
  } catch {
    return '';
  }
}

export default function AnmeldungErfassenPage() {
  const [step, setStep] = useState(1);
  const workshopIdRef = useRef<string | null>(null);

  const flow = useAnmeldungErfassenFlow({
    steps: { workshop: 1, vorname: 2, nachname: 2, email: 2, ist_mitglied: 3, mitgliedsnummer: 3, zahlung_vor_ort: 4, einweisung_datum: 5 },
    items: {
      workshop: r => ({
        id: r.id,
        title: fieldText(r, 'titel'),
        subtitle: whenText(fieldDate(r, 'beginn')),
        stats: [{ label: tx('Plätze'), value: fieldNumber(r, 'max_teilnehmer') ?? '—' }],
      }),
    },
    where: {
      workshop: r => {
        const b = fieldDate(r, 'beginn');
        if (!b) return false;
        try {
          return parseISO(b).getTime() >= Date.now();
        } catch {
          return false;
        }
      },
    },
    check: async ctx => {
      const id = workshopIdRef.current;
      if (!id) return tx('Bitte zuerst einen kommenden Workshop wählen.');
      const [workshop, taken] = await Promise.all([
        ctx.port.get('workshops', id),
        ctx.port.count('anmeldungen', { filter: refFilter('workshop', id) }),
      ]);
      const max = workshop ? fieldNumber(workshop, 'max_teilnehmer') : null;
      if (max != null && taken != null && taken >= max) return tx('Dieser Workshop ist ausgebucht.');
      return null;
    },
  });

  const form = flow.forms.anmeldungen;
  const workshopId = flow.pick('workshop').selectedId ?? null;
  workshopIdRef.current = workshopId;
  const workshopRecord = workshopId ? flow.picks.workshop.recordOf(workshopId) : undefined;
  const maxPlaetze = workshopRecord ? fieldNumber(workshopRecord, 'max_teilnehmer') ?? 0 : 0;
  const needsEinweisung = workshopRecord?.fields.einweisung_erforderlich === true;
  const isMember = form.get('ist_mitglied') === true;

  const taken = useRecordCount(flow.port, 'anmeldungen', {
    filter: workshopId ? refFilter('workshop', workshopId) : undefined,
    where: a => fieldRef(a, 'workshop') === workshopId,
    enabled: Boolean(workshopId),
  });
  const belegt = taken.count ?? 0;
  const full = maxPlaetze > 0 && taken.count != null && belegt >= maxPlaetze;

  return (
    <IntentWizardShell
      title={tx('Anmeldung erfassen')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Eine Person für einen kommenden Workshop anmelden.'),
        needs: [tx('Name und E-Mail der Person'), tx('Mitgliedsnummer, falls Mitglied')],
      }}
    >
      <WizardStep label={tx('Workshop')} description={tx('Für welchen kommenden Workshop wird angemeldet?')}>
        <div className="space-y-4">
          <EntitySelectStep
            {...flow.picks.workshop.select}
            {...flow.pick('workshop')}
            searchPlaceholder={tx('Workshop suchen …')}
            emptyText={tx('Aktuell gibt es keinen kommenden Workshop.')}
          />
          {workshopId && maxPlaetze > 0 && (
            <BudgetTracker
              format="count"
              unit={tx('Plätze')}
              budget={maxPlaetze}
              booked={belegt}
              label={tx('Auslastung des Workshops')}
              texts={{ booked: tx('Belegt'), of: tx('von'), remaining: tx('Frei') }}
            />
          )}
          <StepNav
            hideBack
            nextStepLabel={tx('Person')}
            onNext={() => {
              if (!flow.validateStep(1)) return false;
              if (full) return tx('Dieser Workshop ist ausgebucht.');
            }}
          />
        </div>
      </WizardStep>

      <WizardStep label={tx('Person')} description={tx('Vorname, Nachname und E-Mail-Adresse der Person.')} needs={['workshop']}>
        <div className="space-y-4">
          <Bound form={form} name="vorname" />
          <Bound form={form} name="nachname" />
          <Bound form={form} name="email" />
          <StepNav onBack={() => setStep(1)} onNext={() => flow.validateStep(2)} nextStepLabel={tx('Mitgliedschaft')} />
        </div>
      </WizardStep>

      <WizardStep label={tx('Mitgliedschaft')} description={tx('Ist die Person Mitglied? Dann bitte die Mitgliedsnummer erfassen.')}>
        <div className="space-y-4">
          <Bound form={form} name="ist_mitglied" />
          {isMember && <Bound form={form} name="mitgliedsnummer" />}
          <StepNav
            onBack={() => setStep(2)}
            nextStepLabel={isMember ? (needsEinweisung ? tx('Einweisung') : tx('Prüfen')) : tx('Zahlung')}
            onNext={() => {
              if (!flow.validateStep(3)) return false;
              if (isMember && !fieldTextOf(form.get('mitgliedsnummer'))) return tx('Bitte die Mitgliedsnummer erfassen.');
            }}
          />
        </div>
      </WizardStep>

      <WizardStep
        label={tx('Zahlung')}
        description={tx('Nicht-Mitglieder zahlen vor Ort.')}
        enabledIf={!isMember}
      >
        <div className="space-y-4">
          {workshopRecord && (
            <p className="text-sm text-muted-foreground">
              {tx`Preis für Nicht-Mitglieder: ${fieldNumber(workshopRecord, 'preis_nichtmitglieder') ?? 0} €`}
            </p>
          )}
          <Bound form={form} name="zahlung_vor_ort" />
          <StepNav
            onBack={() => setStep(3)}
            nextStepLabel={needsEinweisung ? tx('Einweisung') : tx('Prüfen')}
            onNext={() => {
              if (form.get('zahlung_vor_ort') !== true) return tx('Bitte bestätigen, dass vor Ort bezahlt wird.');
            }}
          />
        </div>
      </WizardStep>

      <WizardStep
        label={tx('Einweisung')}
        description={tx('Dieser Workshop braucht eine Sicherheitseinweisung — wann findet sie statt?')}
        enabledIf={needsEinweisung}
      >
        <div className="space-y-4">
          <Bound form={form} name="einweisung_datum" />
          <StepNav
            onBack={() => setStep(isMember ? 3 : 4)}
            nextStepLabel={tx('Prüfen')}
            onNext={() => {
              if (!form.get('einweisung_datum')) return tx('Bitte das Datum der Sicherheitseinweisung erfassen.');
            }}
          />
        </div>
      </WizardStep>

      <WizardStep label={tx('Prüfen')}>
        {!flow.submit.done && (
          <SummaryStep
            forms={flow.formList}
            submit={flow.submit}
            whatHappensNext={tx('Die Anmeldung wird angelegt und belegt sofort einen Platz im Workshop.')}
          />
        )}
      </WizardStep>

      {flow.submit.result && (
        <SuccessStep
          result={flow.submit.result}
          forms={flow.formList}
          submit={flow.submit}
          title={tx('Anmeldung erfasst')}
          next={[{ label: tx('Zum Dashboard'), href: '#/' }]}
        />
      )}
    </IntentWizardShell>
  );
}

function fieldTextOf(v: unknown): string {
  return typeof v === 'string' ? v.trim() : '';
}
