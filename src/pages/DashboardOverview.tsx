import { useMemo, useState } from 'react';
import { format, parseISO } from 'date-fns';
import { IconCalendarEvent, IconUserPlus, IconUsers, IconPlus, IconAlertTriangle, IconChartBar } from '@tabler/icons-react';
import type { DashboardData } from '@/hooks/useDashboardData';
import { useEntityCrud } from '@/components/EntityCrud';
import { extractRecordId } from '@/services/livingAppsService';
import { formatDateTime } from '@/lib/formatters';
import { useClock, gruss, namen } from '@/lib/polish';
import { countOf } from '@/config/plan';
import { tx, appLabel, dateFnsLocale } from '@/i18n';
import { DashboardGrid } from '@/components/DashboardGrid';
import { StatCard, StatCardRow } from '@/components/StatCard';
import { WorkList } from '@/components/WorkList';
import { Button } from '@/components/ui/button';
import { CalendarWidget, type CalendarEvent } from '@/components/widgets/CalendarWidget';

type Filter = 'all' | 'full' | 'open';

export default function DashboardOverview({ data }: { data: DashboardData }) {
  const { workshops, anmeldungen, mitgliedsantraege } = data;
  const crud = useEntityCrud(data);
  const clock = useClock();
  const [filter, setFilter] = useState<Filter>('all');

  const nowKey = format(clock, "yyyy-MM-dd'T'HH:mm");

  // Upcoming workshops only (past ones are hidden), with their occupancy
  const upcoming = useMemo(() => {
    const counts = new Map<string, number>();
    anmeldungen.forEach(a => {
      const id = extractRecordId(a.fields.workshop);
      if (id) counts.set(id, (counts.get(id) ?? 0) + 1);
    });
    return workshops
      .filter(w => !!w.fields.beginn && (w.fields.ende ?? w.fields.beginn)! >= nowKey)
      .map(w => {
        const max = w.fields.max_teilnehmer ?? 0;
        const taken = counts.get(w.record_id) ?? 0;
        return { w, max, taken, free: Math.max(0, max - taken), full: max > 0 && taken >= max };
      })
      .sort((a, b) => (a.w.fields.beginn ?? '').localeCompare(b.w.fields.beginn ?? ''));
  }, [workshops, anmeldungen, nowKey]);

  const fullOnes = upcoming.filter(u => u.full);
  const openOnes = upcoming.filter(u => !u.full);
  const shown = filter === 'full' ? fullOnes : filter === 'open' ? openOnes : upcoming;
  const totalMax = upcoming.reduce((s, u) => s + u.max, 0);
  const totalTaken = upcoming.reduce((s, u) => s + Math.min(u.taken, u.max || u.taken), 0);
  const pct = totalMax > 0 ? Math.round((totalTaken / totalMax) * 100) : 0;

  const events: CalendarEvent[] = shown.map(u => ({
    id: `workshops:${u.w.record_id}`,
    start: u.w.fields.beginn!,
    end: u.w.fields.ende,
    title: u.w.fields.titel ?? '—',
    subtitle: u.full ? tx`Ausgebucht · ${u.taken}/${u.max}` : tx`${u.taken}/${u.max} belegt · ${u.free} frei`,
    tone: u.full ? 'destructive' : u.free <= 2 ? 'warning' : 'primary',
  }));

  const newestRequests = useMemo(
    () => [...mitgliedsantraege].sort((a, b) => (b.createdat ?? '').localeCompare(a.createdat ?? '')),
    [mitgliedsantraege],
  );

  const openFlow = (workshopId?: string) => {
    window.location.hash = '#/intents/anmeldung-erfassen' + (workshopId ? `?workshop=${workshopId}` : '');
  };

  const next = upcoming[0];
  const contextLine = next
    ? fullOnes.length > 0
      ? tx`Als Nächstes: ${next.w.fields.titel ?? ''} — ausgebucht sind ${namen(fullOnes.map(u => u.w.fields.titel ?? ''))}.`
      : tx`Als Nächstes: ${next.w.fields.titel ?? ''} — noch ${next.free} Plätze frei.`
    : tx`Aktuell sind keine Workshops geplant — lege den nächsten an.`;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight">{gruss(clock)}</h1>
          <p className="text-sm text-muted-foreground">{contextLine}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => openFlow()}>
            <IconUserPlus size={16} className="shrink-0" />
            <span>{tx('Anmeldung erfassen')}</span>
          </Button>
          {crud.workshops.canWrite && (
            <Button onClick={() => crud.workshops.openCreate({})}>
              <IconPlus size={16} className="shrink-0" />
              <span>{tx('Neuer Workshop')}</span>
            </Button>
          )}
        </div>
      </div>

      <DashboardGrid
        variant="split"
        kpis={
          <StatCardRow>
            <StatCard
              title={tx('Ausgebucht')}
              value={fullOnes.length}
              description={fullOnes.length > 0 ? tx('Keine Anmeldungen mehr möglich') : tx('Noch überall Platz')}
              icon={<IconAlertTriangle size={18} className="text-muted-foreground" />}
              tone={fullOnes.length > 0 ? 'warning' : 'default'}
              onClick={() => setFilter(f => (f === 'full' ? 'all' : 'full'))}
              active={filter === 'full'}
            />
            <StatCard
              title={tx('Mit freien Plätzen')}
              value={openOnes.length}
              description={tx('Kommende Workshops, offen für Anmeldungen')}
              icon={<IconCalendarEvent size={18} className="text-muted-foreground" />}
              onClick={() => setFilter(f => (f === 'open' ? 'all' : 'open'))}
              active={filter === 'open'}
            />
            <StatCard
              title={tx('Belegung')}
              value={`${pct} %`}
              description={tx`${totalTaken} von ${totalMax} Plätzen vergeben`}
              icon={<IconUsers size={18} className="text-muted-foreground" />}
            />
          </StatCardRow>
        }
        aside={
          <>
            <WorkList
              title={tx('Belegung je Workshop')}
              icon={<IconChartBar size={14} />}
              items={[...upcoming]
                .sort((a, b) => Number(b.full) - Number(a.full) || a.free - b.free)
                .map(u => ({
                  id: u.w.record_id,
                  title: u.w.fields.titel ?? '—',
                  secondLine: (
                    <>
                      {u.full ? (
                        <span className="font-medium text-destructive">{tx('Ausgebucht')}</span>
                      ) : (
                        <span className="font-medium">{tx`${u.free} frei`}</span>
                      )}
                      <span className="text-muted-foreground">
                        {' · '}{countOf('anmeldungen', u.taken, appLabel('anmeldungen'))}{` / ${u.max}`}
                      </span>
                    </>
                  ),
                  action: u.full ? undefined : { label: tx('+ Anmeldung'), onClick: () => openFlow(u.w.record_id) },
                }))}
              onItemClick={id => {
                const r = workshops.find(w => w.record_id === id);
                if (r) crud.workshops.openDetail(r);
              }}
              empty={{ text: tx('Keine kommenden Workshops'), action: crud.workshops.canWrite ? { label: tx('Workshop anlegen'), onClick: () => crud.workshops.openCreate({}) } : undefined }}
            />
            <WorkList
              title={tx('Neue Mitgliedsanträge')}
              icon={<IconUserPlus size={14} />}
              items={newestRequests.map(m => ({
                id: m.record_id,
                title: `${m.fields.vorname ?? ''} ${m.fields.nachname ?? ''}`.trim() || '—',
                secondLine: (
                  <span className="text-muted-foreground">
                    {(m.fields.interessen ?? []).map(i => i.label).join(', ') || m.fields.email || '—'}
                    {' · '}{formatDateTime(m.createdat ? format(parseISO(m.createdat), "yyyy-MM-dd'T'HH:mm") : undefined)}
                  </span>
                ),
              }))}
              onItemClick={id => {
                const r = mitgliedsantraege.find(m => m.record_id === id);
                if (r) crud.mitgliedsantraege.openDetail(r);
              }}
              empty={{ text: tx('Noch keine Anträge — der Link „Mitglied werden“ ist öffentlich.') }}
            />
          </>
        }
        primary={
          <CalendarWidget
            events={events}
            defaultView="agenda"
            weekStartsOn={1}
            locale={dateFnsLocale()}
            onEventClick={ev => {
              const id = ev.id.split(':')[1];
              const r = workshops.find(w => w.record_id === id);
              if (r) crud.workshops.openDetail(r);
            }}
          />
        }
      />
      {crud.surfaces}
    </div>
  );
}
