/**
 * widgets/JoinQr.tsx — the plan's public pages as BOUND QR codes and links.
 *
 * @since 2026-11-26 (a QR view asked for its page by an entity the page has no link to and
 *        read „noch nicht veröffentlicht“ over a published page)
 *
 * GENERATED FROM THE PLAN — one component and one hook per public page, already tied to
 * its page. Place it; never name an entity or a slug, never call PublicPageQr or
 * usePublicPageLink yourself for a page listed here:
 *   <WorkshopsAnmeldenQr size="34vh" />   → #/public/workshops-anmelden (one link for everybody)
 *   <MitgliedWerdenQr size="34vh" />   → #/public/mitglied-werden (one link for everybody)
 * Every component takes the QR's own props (size, showLink, linkClassName …).
 */
import { PublicPageQr, usePublicPageLink, type PublicPageQrProps } from '@/components/widgets/PublicPageQr';

type QrProps = Omit<PublicPageQrProps, 'entity' | 'recordId' | 'page'>;
type ForRecord = QrProps & { recordId: string | null | undefined };

/** „workshops-anmelden“ — one link for everybody — Visitors see upcoming workshops as cards with photo, date, free spots and non-member price, pick one and sign up. Free spots are shown per workshop without anyo */
export function WorkshopsAnmeldenQr(qr: QrProps) {
  return <PublicPageQr entity="" recordId={null} page="workshops-anmelden" {...qr} />;
}
export function useWorkshopsAnmeldenLink() {
  return usePublicPageLink('', null, 'workshops-anmelden');
}

/** „mitglied-werden“ — one link for everybody — Visitors apply for membership with name, email, what they want to make, how they heard about us and agreement to the house rules. */
export function MitgliedWerdenQr(qr: QrProps) {
  return <PublicPageQr entity="" recordId={null} page="mitglied-werden" {...qr} />;
}
export function useMitgliedWerdenLink() {
  return usePublicPageLink('', null, 'mitglied-werden');
}
