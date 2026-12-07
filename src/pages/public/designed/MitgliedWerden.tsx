// Generated from the plan — the page „mitglied-werden“: its workings are the hook, its look the block list.
import { DesignedPage, type BlockDrawers } from '@/components/public/DesignedPage';
import { DesignedEntry } from '@/components/public/DesignedEntry';
import { PAGE_BLOCKS } from '@/config/designs';
import { useMitgliedWerdenPage } from '@/lib/journey/pages/MitgliedWerden';

// the drawers of the block types this page has — nothing else is loaded with it
const DRAW = { entry: DesignedEntry } as unknown as BlockDrawers;

export default function MitgliedWerden() {
  return <DesignedPage slug="mitglied-werden" blocks={PAGE_BLOCKS['mitglied-werden']} page={useMitgliedWerdenPage()} draw={DRAW} />;
}
