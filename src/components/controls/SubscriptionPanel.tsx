import { useState, useMemo } from 'react';
import styled from 'styled-components';
import { Panel } from '../layout/Panel';
import { KindDial } from './KindDial';
import { LimitKnob } from './LimitKnob';
import { TimeSlider } from './TimeSlider';
import { TextInput } from './TextInput';
import { BigButton } from './BigButton';
import { useNostr } from '../../context/NostrContext';
import type { NostrFilter } from '../../types/nostr';

const Controls = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const DialRow = styled.div`
  display: flex;
  justify-content: space-around;
  align-items: flex-start;
`;

const ButtonRow = styled.div`
  display: flex;
  gap: 12px;
  justify-content: center;
  margin-top: 8px;
`;

const PreviewBox = styled.pre`
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 13px;
  color: ${({ theme }) => theme.colors.phosphorGreen};
  background: ${({ theme }) => theme.colors.background};
  border: 1px solid ${({ theme }) => theme.colors.panelBorderDim};
  border-radius: 4px;
  padding: 8px;
  overflow-x: auto;
  white-space: pre-wrap;
  word-break: break-all;
  max-height: 80px;
  text-shadow: 0 0 4px ${({ theme }) => theme.colors.phosphorGreen}20;
`;

const ActiveSubs = styled.div`
  font-size: 14px;
  color: ${({ theme }) => theme.colors.amber};
  margin-top: 8px;
`;

const SubItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 4px 0;
  font-size: 13px;
  color: ${({ theme }) => theme.colors.textDim};
`;

const CancelBtn = styled.button`
  color: ${({ theme }) => theme.colors.disconnected};
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 13px;
  cursor: pointer;
  &:hover { text-decoration: underline; }
`;

export function SubscriptionPanel() {
  const { state, sendSubscription, cancelSubscription } = useNostr();
  const [kind, setKind] = useState(1);
  const [limit, setLimit] = useState(25);
  const [sinceAgo, setSinceAgo] = useState(3600); // 1 hour ago
  const [untilAgo, setUntilAgo] = useState(0); // now
  const [authors, setAuthors] = useState('');
  const [ids, setIds] = useState('');

  const connectedRelays = state.relays.filter(r => r.status === 'connected');

  const filter = useMemo((): NostrFilter => {
    const f: NostrFilter = { kinds: [kind], limit };
    const now = Math.floor(Date.now() / 1000);
    if (sinceAgo > 0) f.since = now - sinceAgo;
    if (untilAgo > 0) f.until = now - untilAgo;
    if (authors.trim()) {
      f.authors = authors.split(',').map(a => a.trim()).filter(Boolean);
    }
    if (ids.trim()) {
      f.ids = ids.split(',').map(i => i.trim()).filter(Boolean);
    }
    return f;
  }, [kind, limit, sinceAgo, untilAgo, authors, ids]);

  const previewMessage = JSON.stringify(['REQ', '<sub_id>', filter], null, 2);

  const handleTransmit = () => {
    for (const relay of connectedRelays) {
      sendSubscription(relay.url, [filter]);
    }
  };

  const handleCloseAll = () => {
    for (const sub of state.subscriptions) {
      cancelSubscription(sub.id);
    }
  };

  return (
    <Panel title="Signal Tuner">
      <Controls>
        <DialRow>
          <KindDial value={kind} onChange={setKind} />
          <LimitKnob value={limit} onChange={setLimit} />
        </DialRow>

        <TimeSlider label="Since" value={sinceAgo} onChange={setSinceAgo} max={86400 * 7} />
        <TimeSlider label="Until" value={untilAgo} onChange={setUntilAgo} max={86400} />

        <TextInput
          label="Authors (hex pubkeys, comma-separated)"
          value={authors}
          onChange={setAuthors}
          placeholder="abc123..., def456..."
        />
        <TextInput
          label="Event IDs (hex, comma-separated)"
          value={ids}
          onChange={setIds}
          placeholder="abc123..., def456..."
        />

        <PreviewBox>{previewMessage}</PreviewBox>

        <ButtonRow>
          <BigButton
            variant="green"
            onClick={handleTransmit}
            disabled={connectedRelays.length === 0}
          >
            Transmit
          </BigButton>
          <BigButton
            variant="red"
            onClick={handleCloseAll}
            disabled={state.subscriptions.length === 0}
          >
            Close
          </BigButton>
        </ButtonRow>

        {state.subscriptions.length > 0 && (
          <ActiveSubs>
            Active Subscriptions:
            {state.subscriptions.map(sub => (
              <SubItem key={sub.id}>
                <span>{sub.id} @ {sub.relayUrl}</span>
                <CancelBtn onClick={() => cancelSubscription(sub.id)}>cancel</CancelBtn>
              </SubItem>
            ))}
          </ActiveSubs>
        )}
      </Controls>
    </Panel>
  );
}
