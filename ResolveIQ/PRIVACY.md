# ResolveIQ Privacy Policy

Effective date: 22 December 2026

## Overview

ResolveIQ is an independently developed experimental enterprise investigation assistant built using Atlassian Forge.

## Data processing

ResolveIQ reads Jira work items and Confluence documents using authorized Atlassian APIs to retrieve contextual evidence and generate investigation recommendations.

When a user requests AI analysis, selected work item details and document content are transmitted to OpenRouter and the configured AI inference provider for processing.

## Data storage

The current implementation does not maintain a separate persistent database of retrieved enterprise content or generated reports. Third-party services may process or retain information according to their applicable policies and configuration.

## Security and appropriate use

API credentials are stored as encrypted Forge environment variables. Users should only submit synthetic or explicitly authorized data for AI analysis and should not submit confidential information, credentials, or sensitive personal data.

ResolveIQ is an experimental prototype and its AI-generated recommendations require human review.

## Third-party services

- Atlassian: https://www.atlassian.com/legal/privacy-policy
- OpenRouter: https://openrouter.ai/privacy

## Contact

For privacy questions or requests, contact the developer through the ResolveIQ GitHub repository:

https://github.com/adityajain001/ResolveIQ/issuescd /workspaces/ResolveIQ/ResolveIQ
forge install list -e production