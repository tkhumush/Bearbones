import styled from 'styled-components';
import { Panel } from '../layout/Panel';
import { RelaySlot } from './RelaySlot';
import { BigButton } from '../controls/BigButton';
import { useNostr } from '../../context/NostrContext';

const AddButtonRow = styled.div`
  margin-top: 8px;
  display: flex;
  justify-content: center;
`;

export function RelayPanel() {
  const { state, connect, disconnect, addRelay, removeRelay, setRelayUrl } = useNostr();

  const handleToggle = (url: string, status: string) => {
    if (status === 'disconnected') {
      connect(url);
    } else {
      disconnect(url);
    }
  };

  return (
    <Panel title="Relay Frequencies">
      {state.relays.map((relay, i) => (
        <RelaySlot
          key={`${relay.url}-${i}`}
          url={relay.url}
          status={relay.status}
          onUrlChange={(url) => setRelayUrl(i, url)}
          onToggle={() => handleToggle(relay.url, relay.status)}
          onRemove={() => removeRelay(relay.url)}
        />
      ))}
      <AddButtonRow>
        <BigButton variant="amber" onClick={() => addRelay('wss://')}>
          + Add Relay
        </BigButton>
      </AddButtonRow>
    </Panel>
  );
}
