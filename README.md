# ResolveIQ

**Context-aware enterprise investigation assistant for Jira and Confluence**

ResolveIQ helps engineering teams investigate unresolved issues by combining historical organizational records with relevant technical documentation and generating evidence-backed recommendations.

## Problem

When an incident occurs, engineering teams often spend considerable time searching previous Jira issues, troubleshooting documentation and historical resolutions before deciding what to do next.

ResolveIQ brings this information directly into the Jira work item.

## Features

- Automatic retrieval of the current Jira work item
- Historical issue retrieval using JQL
- Jaccard similarity-based relevance ranking
- Duplicate title grouping
- Confluence document retrieval using CQL
- Detailed evidence extraction from selected records
- AI-generated investigation reports with source references
- Distinction between hypotheses and documented findings
- Configurable LLM inference through OpenRouter
- Model metadata, inference latency and token usage tracking

## Architecture

```mermaid
flowchart TD
    A[Current Jira Work Item] --> B[Atlassian Forge Resolver]
    B --> C[Jira API: Historical Issues]
    B --> D[Confluence API: Documentation]
    C --> E[Jaccard Ranking and Title Grouping]
    D --> F[Document Extraction]
    E --> G[Evidence Bundle]
    F --> G
    G --> H[OpenRouter LLM]
    H --> I[Evidence-Based Investigation Report]
    I --> J[Jira Issue Panel]
```

## Technology Stack

| Component | Technology |
|---|---|
| Application platform | Atlassian Forge |
| Frontend | React and Forge UI Kit |
| Backend | JavaScript and Node.js |
| Data sources | Jira and Confluence REST APIs |
| Retrieval | JQL and CQL |
| Relevance ranking | Jaccard similarity |
| Inference gateway | OpenRouter |
| Baseline model | Gemini 3.5 Flash Lite |

## Installation and Usage

Install ResolveIQ using the installation link provided with the Codegeist submission. The target Atlassian site must have both Jira and Confluence, and ResolveIQ must be installed or connected to both products. Site administrator approval may be required.

1. Open a Jira work item.
2. Open ResolveIQ from the Apps menu.
3. Select **Retrieve Evidence**.
4. Review the historical Jira records and Confluence documents.
5. Select **Generate Investigation Report** using synthetic or explicitly authorized data.
6. Review the report, source references, uncertainty and model metadata.

The shared production deployment uses the developer-configured OpenRouter credentials; reviewers do not need to enter an API key in the Jira interface. Successful inference also depends on provider availability and the configured usage limits.

## Reproducing the Demo

Create the following synthetic records within the same Atlassian site. The issue and page identifiers will be different on each site.

### Historical Jira issue — Done

**Title:** Webhook signature verification failure after key rotation

**Description:** Synthetic historical incident. Webhook requests returned HTTP 401 following signing key rotation. The root cause was a stale cached signing key. Refreshing the verification key cache resolved the issue, and subsequent test requests succeeded.

### Confluence page

**Title:** Webhook Signature Verification Failure - Troubleshooting Runbook

**Content:** Synthetic demonstration runbook. Webhook signature verification failures can occur after signing key rotation if the verification service uses a stale cached signing key. Check the active signing key version, compare it against the cached verification key version, inspect logs for signature mismatch errors, refresh the cache only if confirmed stale, and validate subsequent webhook requests. Monitor the authentication failure rate after remediation.

### Current Jira issue — To Do

**Title:** Webhook signature verification failure

**Description:** Synthetic demonstration incident. Webhook requests are failing with HTTP 401 following signing key rotation. The underlying cause has not yet been verified. An investigation is required.

Create both Jira issues in the same Jira space and mark only the historical one as Done. Publish the Confluence page, then open the current work item and run ResolveIQ. If recently created records do not appear immediately, allow time for search indexing and retry retrieval.

Expected result: the investigation cites the completed Jira issue and the Confluence runbook, identifies stale cached signing keys as a hypothesis, and recommends verification before remediation.

## Prototype Evaluation

| Test scenario | Jira evidence supplied | Confluence evidence supplied | Inference latency | Total tokens |
|---|---:|---:|---:|---:|
| Notification upgrade investigation | 3 | 0 | 3.63 s | 1,342 |
| Webhook signature verification failure | 1 | 1 | 2.73 s | 1,162 |

The controlled webhook investigation successfully referenced both Jira and Confluence evidence, identified a possible root cause and produced recommended verification and remediation steps. The requested and returned model was `google/gemini-3.5-flash-lite` in both runs, with temperature 0.2 and prompt version 1.0.

These are two individual prototype observations, not aggregate accuracy or performance benchmarks. The latency shown measures the LLM call, not the entire retrieval workflow.

## Privacy and Limitations

ResolveIQ is an experimental prototype. It uses an external inference provider to process selected evidence. Users should only submit authorized or synthetic information.

Recommendations require human verification. The application does not execute remediation actions automatically. The current retrieval pipeline is lexical rather than embedding-based; it limits analysis to a small evidence set and does not independently verify operational telemetry.

See the [Privacy Policy](ResolveIQ/PRIVACY.md).

## Future Development

- Hybrid semantic and keyword retrieval
- Adaptive candidate pool selection
- Evidence quality scoring
- Multi-model evaluation and benchmarking
- Rovo agent integration
- Persistent investigation history
- Human-approved workflow automation
