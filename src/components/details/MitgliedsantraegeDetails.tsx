import type { Mitgliedsantraege } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { usePermissions } from '@/lib/permissions';

export interface MitgliedsantraegeDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Mitgliedsantraege;
}

export function MitgliedsantraegeDetails({
  record,
}: MitgliedsantraegeDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('mitgliedsantraege', 'vorname')} value={record.fields.vorname} format="text" />
        <RecordField label={fieldLabel('mitgliedsantraege', 'nachname')} value={record.fields.nachname} format="text" />
        <RecordField label={fieldLabel('mitgliedsantraege', 'email')} value={record.fields.email} format="email" />
        <RecordField label={fieldLabel('mitgliedsantraege', 'interessen')} value={Array.isArray(record.fields.interessen) ? record.fields.interessen.map((v: unknown) => (v && typeof v === 'object' && 'label' in v) ? (v as {label: unknown}).label : v).join(', ') : null} format="text" />
        <RecordField label={fieldLabel('mitgliedsantraege', 'herkunft')} value={record.fields.herkunft} format="longtext" className="md:col-span-2" />
        <RecordField label={fieldLabel('mitgliedsantraege', 'hausordnung_akzeptiert')} value={record.fields.hausordnung_akzeptiert} format="bool" />
      </RecordSection>

      <RecordAttachments appId={APP_IDS.MITGLIEDSANTRAEGE} recordId={record.record_id} readOnly={!perms.canWrite('mitgliedsantraege')} />
    </>
  );
}
