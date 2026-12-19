import React from 'react';
import ForgeReconciler, {
  Box,
  Heading,
  Inline,
  Lozenge,
  Stack,
  Text,
  useProductContext,
} from '@forge/react';
import { invoke } from '@forge/bridge';

function App() {
  const context = useProductContext();
  const [data, setData] = React.useState(null);

  React.useEffect(() => {
    if (!context) return;
    invoke('panelFn', { extension: context.extension }).then(setData);
  }, [context]);

  if (!data) return <Text>Loading timeline...</Text>;
  if (data.error) return <Text>{data.error}</Text>;

  const { summary, blockers, next } = data;
  const verdictColor = next?.verdict === 'healthy' ? 'success' : 'moved';

  return (
    <Stack space="space.200">
      <Inline space="space.100" alignBlock="center">
        <Heading as="h3">{summary.issueKey}</Heading>
        <Lozenge appearance={verdictColor}>{next?.verdict}</Lozenge>
      </Inline>
      <Text>
        {summary.ageDays} days old. {summary.timeInCurrentStatusDays} days in{' '}
        {summary.currentStatus}.
      </Text>
      {next?.reasons?.length > 0 && (
        <Box>
          <Heading as="h4">Why it is stuck</Heading>
          <Stack space="space.050">
            {next.reasons.map((r, i) => (
              <Text key={i}>{r}</Text>
            ))}
          </Stack>
        </Box>
      )}
      {next?.actions?.length > 0 && (
        <Box>
          <Heading as="h4">What to do</Heading>
          <Stack space="space.050">
            {next.actions.map((a, i) => (
              <Text key={i}>{a}</Text>
            ))}
          </Stack>
        </Box>
      )}
      {blockers?.linkedBlockers?.length > 0 && (
        <Box>
          <Heading as="h4">Linked blockers</Heading>
          {blockers.linkedBlockers.map((b) => (
            <Text key={b.issueKey}>
              {b.issueKey}: {b.summary} ({b.status})
            </Text>
          ))}
        </Box>
      )}
    </Stack>
  );
}

ForgeReconciler.render(<App />);
