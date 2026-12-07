// Generated from the plan — the page „workshops-anmelden“: its workings are the hook, its look the block list.
import { DesignedPage, type BlockDrawers } from '@/components/public/DesignedPage';
import { DesignedEntry } from '@/components/public/DesignedEntry';
import { PAGE_BLOCKS } from '@/config/designs';
import { useWorkshopsAnmeldenPage } from '@/lib/journey/pages/WorkshopsAnmelden';

// the drawers of the block types this page has — nothing else is loaded with it
const DRAW = { entry: DesignedEntry } as unknown as BlockDrawers;

export default function WorkshopsAnmelden() {
  return <DesignedPage slug="workshops-anmelden" blocks={PAGE_BLOCKS['workshops-anmelden']} page={useWorkshopsAnmeldenPage()} draw={DRAW} />;
}
