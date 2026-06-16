import ControlPanel from '@/components/ControlPanel';
import DFACanvas from '@/components/DFACanvas';
import BottomInfoTray from '@/components/BottomInfoTray';
import SimulationOverlay from '@/components/SimulationOverlay';

export default function SimulatorPage() {
  return (
    <div className="flex flex-col" style={{ height: 'calc(100vh - 48px)' }}>
      <div className="flex flex-1 overflow-hidden">
        <ControlPanel />
        <div className="flex-1 relative overflow-hidden">
          <SimulationOverlay />
          <DFACanvas />
        </div>
      </div>
      <BottomInfoTray />
    </div>
  );
}
