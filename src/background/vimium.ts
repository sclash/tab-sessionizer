let vimiumId: string | null = null;

export async function detectVimium(): Promise<void> {
  try {
    const extensions = await chrome.management.getAll();
    const vimium = extensions.find(e => e.name.toLowerCase().includes('vimium'));
    vimiumId = vimium?.id ?? null;
    if (vimiumId !== null) {
      console.log('Found Vimium:', vimiumId);
    }
  } catch (err) {
    console.error('Failed to find Vimium:', err);
    vimiumId = null;
  }
}

export function getVimiumId(): string | null {
  return vimiumId;
}
