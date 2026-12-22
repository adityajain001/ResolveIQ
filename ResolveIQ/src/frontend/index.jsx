import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Text, Button, Heading
} from '@forge/react';
import { invoke } from '@forge/bridge';

const App = () => {
  const [data, setData] = useState(null);
  const [retrieval, setRetrieval] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [searching, setSearching] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    invoke('getIssue')
      .then(setData)
      .catch(err => setError(err.message));
  }, []);

  const retrieveEvidence = async () => {
    setSearching(true);
    setError(null);
    setAnalysis(null);
    setRetrieval(null);

    try {
      const results = await Promise.allSettled([
        invoke('findRelatedIssues', {
          summary: data.summary
        }),
        invoke('searchConfluence', {
          summary: data.summary
        })
      ]);

      const related = results[0].status === 'fulfilled'
        ? results[0].value : [];

      const pages = results[1].status === 'fulfilled'
        ? results[1].value : [];

      const warnings = results
        .filter(result => result.status === 'rejected')
        .map(result => result.reason.message);

      const selection = {
        issueKeys: related.slice(0, 3)
          .map(issue => issue.key),
        pageIds: pages.slice(0, 3)
          .map(page => page.id)
      };

      const bundle = await invoke(
        'collectEvidence', selection
      );

      setRetrieval({
        related,
        pages,
        selection,
        bundle,
        warnings
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSearching(false);
    }
  };

  const generateReport = async () => {
    setAnalyzing(true);
    setError(null);
    setAnalysis(null);

    try {
      const result = await invoke(
        'analyzeEvidence',
        retrieval.selection
      );

      setAnalysis(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setAnalyzing(false);
    }
  };

  if (!data) {
    return <Text>{error || 'Loading work item...'}</Text>;
  }

  return (
    <>
      <Heading size="large">ResolveIQ</Heading>
      <Text>Enterprise Investigation Assistant</Text>

      <Heading size="medium">Current Work Item</Heading>
      <Text>Issue: {data.key}</Text>
      <Text>Summary: {data.summary}</Text>
      <Text>Status: {data.status}</Text>
      <Text>Priority: {data.priority}</Text>
      <Text>Assignee: {data.assignee || 'Unassigned'}</Text>

      <Button
        onClick={retrieveEvidence}
        isDisabled={searching || analyzing}
      >
        {searching ? 'Retrieving...' : 'Retrieve Evidence'}
      </Button>

      {retrieval && (
        <>
          <Heading size="medium">Retrieval Results</Heading>

          <Text>
            Jira candidates: {retrieval.related.reduce(
              (total, issue) =>
                total + (issue.occurrenceCount || 1), 0
            )}
          </Text>

          <Text>
            Unique title groups: {retrieval.related.length}
          </Text>

          <Text>
            Confluence pages: {retrieval.pages.length}
          </Text>

          <Heading size="medium">Supporting Evidence</Heading>

          {retrieval.bundle.evidence.map(item => (
            <React.Fragment key={`${item.source}-${item.id}`}>
              <Heading size="small">
                {item.source}: {item.id}
              </Heading>
              <Text>{item.title}</Text>
              <Text>
                {(item.description || item.content ||
                  'No detailed content available').slice(0, 600)}
              </Text>
            </React.Fragment>
          ))}

          {[...retrieval.warnings,
          ...retrieval.bundle.warnings].map((warning, i) => (
            <Text key={i}>Warning: {warning}</Text>
          ))}

          <Text>
            AI analysis sends selected evidence to OpenRouter.
            Use only approved or synthetic data.
          </Text>

          <Button
            onClick={generateReport}
            isDisabled={
              analyzing || searching ||
              retrieval.bundle.evidence.length === 0
            }
            appearance="primary"
          >
            {analyzing
              ? 'Investigating...'
              : 'Generate Investigation Report'}
          </Button>
        </>
      )}

      {analysis && (
        <>
          <Heading size="medium">
            Investigation Report
          </Heading>

          {analysis.report.split('\n')
            .filter(line => line.trim())
            .map((line, index) => {
              const clean = line.trim()
                .replace(/\*\*/g, '')
                .replace(/`/g, '');

              if (/^#{1,6}\s/.test(clean)) {
                return (
                  <Heading key={index} size="small">
                    {clean.replace(/^#{1,6}\s*/, '')}
                  </Heading>
                );
              }

              return (
                <Text key={index}>
                  {clean.replace(/^[*-]\s+/, '• ')}
                </Text>
              );
            })}

          <Heading size="medium">
            Investigation Metadata
          </Heading>

          <Text>
            Requested model: {analysis.metadata.requestedModel}
          </Text>

          <Text>
            Actual model: {analysis.metadata.actualModel}
          </Text>

          <Text>
            Provider: {analysis.metadata.provider}
          </Text>

          <Text>
            Temperature: {analysis.metadata.temperature}
          </Text>

          <Text>
            Prompt version: {analysis.metadata.promptVersion}
          </Text>

          <Text>
            Latency: {(
              analysis.metadata.latencyMs / 1000
            ).toFixed(2)} seconds
          </Text>

          <Text>
            Total tokens: {
              analysis.metadata.usage?.total_tokens ??
              'Not reported'
            }
          </Text>

          <Text>
            Generation ID: {analysis.metadata.generationId}
          </Text>
        </>
      )}

      {error && <Text>Error: {error}</Text>}
    </>
  );
};

ForgeReconciler.render(<App />);