import { contextBridge, ipcRenderer } from 'electron';
import type { DatabaseState, NotchStatus } from './types';

contextBridge.exposeInMainWorld('electronAPI', {
  isElectron: true,
  getState: (): Promise<DatabaseState> => ipcRenderer.invoke('db:get'),
  saveState: (state: DatabaseState): Promise<DatabaseState> => ipcRenderer.invoke('db:save', state),
  toggleMainWindow: (): Promise<void> => ipcRenderer.invoke('window:toggle-main'),
  hideMainWindow: (): Promise<void> => ipcRenderer.invoke('window:hide-main'),
  moveNotchBy: (dx: number, dy: number): void => ipcRenderer.send('notch:move-by', dx, dy),
  setWindowExpanded: (expanded: boolean): Promise<void> =>
    ipcRenderer.invoke('window:set-expanded', expanded),
  setNotchVisible: (visible: boolean): Promise<void> => ipcRenderer.invoke('window:set-notch', visible),
  updateNotchStatus: (status: NotchStatus): void => ipcRenderer.send('notch:update-status', status),
  onNotchStatus: (cb: (status: NotchStatus) => void): (() => void) => {
    const listener = (_event: Electron.IpcRendererEvent, status: NotchStatus) => cb(status);
    ipcRenderer.on('notch:status', listener);
    return () => ipcRenderer.removeListener('notch:status', listener);
  },
});
