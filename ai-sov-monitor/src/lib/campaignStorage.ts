const ACTIVE_CAMPAIGN_KEY = 'active_campaign_id';

export function loadActiveCampaignId(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(ACTIVE_CAMPAIGN_KEY);
}

export function saveActiveCampaignId(id: string | null): void {
  if (typeof window === 'undefined') return;
  if (id) {
    localStorage.setItem(ACTIVE_CAMPAIGN_KEY, id);
  } else {
    localStorage.removeItem(ACTIVE_CAMPAIGN_KEY);
  }
}
