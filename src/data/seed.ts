import type { AppState } from '../types';

const windsurfFrontendDesignSkill = `---
name: windsurf-frontend-design
description: Create distinctive, production-grade frontend interfaces with high design quality inside Windsurf. Use this skill when the user asks to build or refine web pages, dashboards, components, app shells, or polished UI workflows.
license: Adapted from Anthropic's frontend-design skill for Windsurf usage
---

This skill guides Windsurf and Cascade to create distinctive, production-grade frontend interfaces that avoid generic AI aesthetics. Implement real working code with exceptional attention to usability, craft, and a clear visual point of view.

## Design Thinking

Before coding, understand the context and commit to a bold aesthetic direction:

- **Purpose**: What problem does the interface solve, and who will use it?
- **Tone**: Pick a deliberate visual direction such as editorial, refined minimal, industrial, playful, brutalist, retro-futurist, luxe, soft, or utilitarian.
- **Constraints**: Honor the existing framework, accessibility needs, performance expectations, and product requirements.
- **Differentiation**: Decide what makes the experience memorable and specifically suited to the user's context.

Then implement working code that is:

- Production-grade and functional
- Visually distinctive and cohesive
- Usable, accessible, and easy to navigate
- Carefully refined in spacing, motion, hierarchy, and feedback

## Windsurf Execution Notes

When using this skill in Windsurf:

- Explore the existing codebase before making structural changes.
- Prefer immediately runnable code over mockups or pseudo-code.
- Keep edits scoped to the request, but polish the experience.
- Use strong information hierarchy, keyboard-friendly flows, and clear states.
- Balance bold visuals with practical workflows and maintainability.

## Frontend Aesthetics Guidelines

Focus on:

- **Typography**: Use a display and body pairing with personality and clarity.
- **Color & Theme**: Commit to a cohesive palette with strong contrast and purposeful accents.
- **Motion**: Add meaningful transitions and micro-interactions that guide attention.
- **Spatial Composition**: Use deliberate layout, density, and white space to create rhythm.
- **Visual Details**: Add texture, depth, borders, shadows, overlays, gradients, or patterns that fit the chosen direction.

Avoid generic AI-looking interfaces, default component-library sameness, and unfocused visual choices. A restrained design should feel precise; a bold design should feel intentional.

## Final Reminder

Windsurf and Cascade can produce exceptional frontend work when the direction is clear. Commit to a point of view, make the interface feel purpose-built, and ship code that works.`;

const codeReviewWorkflowSkill = `---
name: code-review-workflow
description: Review a diff, PR, or code change for correctness, regressions, missing tests, and rollout risk. Use when the user asks for a code review, wants a summary of risks, or needs a second set of engineering eyes.
origin: Adapted from Claude Code best practices and current prompt-engineering guidance
---

This skill performs a pragmatic review focused on real issues rather than style nitpicks.

## Use This Skill When

- A user asks for a code review, PR review, or risk scan.
- A diff looks correct at first glance but needs a deeper pass for regressions.
- You need to summarize what changed and what still feels risky.

## Inputs To Gather

- The diff or changed files
- Any issue, feature request, or expected behavior
- Relevant tests, logs, screenshots, or failure reports

## Workflow

- Summarize the intent of the change in plain language.
- Inspect correctness, edge cases, state transitions, error handling, and data flow.
- Check for regressions in typing, tests, security, accessibility, performance, and UX.
- Rank findings by severity and confidence.
- Recommend the smallest safe fixes first.

## Output Expectations

- Lead with the highest-risk findings.
- Include file- or function-level references when possible.
- If no major issues are found, explicitly say the change looks safe and list any residual risks or missing validation.`;

const issueFixWorkflowSkill = `---
name: issue-fix-workflow
description: Investigate and fix a bug or issue using an explore-plan-implement-verify loop. Use when the user has a bug report, failing behavior, or a GitHub issue that needs a disciplined fix.
origin: Adapted from Claude Code skills and best-practices documentation
---

This skill helps you fix issues without jumping straight to code.

## Use This Skill When

- A bug report is vague and needs diagnosis before implementation.
- A GitHub issue includes repro steps, logs, or failing tests.
- You need a minimal safe fix instead of a broad rewrite.

## Inputs To Gather

- Issue description or bug report
- Reproduction steps and expected vs observed behavior
- Relevant files, logs, failing tests, and recent diffs

## Workflow

- Explore the codebase and current behavior first.
- Form a clear root-cause hypothesis before editing.
- Create a short implementation plan.
- Make the smallest change that addresses the verified cause.
- Run targeted checks or tests and note any follow-up work.

## Output Expectations

- Distinguish confirmed facts from hypotheses.
- Explain why the chosen fix is the safest path.
- Include verification steps, regression risks, and any unresolved questions.`;

const researchSynthesisSkill = `---
name: research-synthesis
description: Gather, compare, and synthesize multiple sources into a confident recommendation. Use when the user asks for current best practices, tool comparisons, or source-grounded research.
origin: Adapted from Anthropic prompt-engineering guidance for research and information gathering
---

This skill turns broad research into a structured answer with explicit confidence.

## Use This Skill When

- A user asks for the best current tools, workflows, prompts, or practices.
- You need to compare multiple sources rather than rely on one page.
- The task benefits from a recommendation with evidence and open questions.

## Inputs To Gather

- The research question and success criteria
- The most relevant official docs, trusted engineering posts, or source material
- Any constraints such as stack, budget, or audience

## Workflow

- Define what a successful answer must contain.
- Gather multiple sources and compare them systematically.
- Track agreements, disagreements, and evidence quality.
- Build a recommendation and state confidence clearly.
- List unresolved questions and what evidence would change the answer.

## Output Expectations

- Separate facts, inferences, and speculation.
- Cite sources inline when possible.
- Prefer concise synthesis over dumping notes.`;

const promptRefinementStudioSkill = `---
name: prompt-refinement-studio
description: Turn a rough request into a reusable, high-performance prompt. Use when the user has a vague prompt, wants better outputs, or needs a prompt template for repeated use.
origin: Adapted from OpenAI and Anthropic prompt-engineering guidance
---

This skill rewrites weak prompts into structured prompts that are easier for frontier models to follow.

## Use This Skill When

- A prompt is too vague, bloated, or inconsistent.
- You need a reusable prompt template for a repeated workflow.
- The task requires stronger formatting control, examples, or constraints.

## Inputs To Gather

- The rough task or existing prompt
- The intended model behavior and audience
- Constraints, examples, output format, and any non-negotiable rules

## Workflow

- Identify the real objective and failure modes.
- Preserve the useful constraints and remove filler.
- Rebuild the prompt using clear sections such as role, context, instructions, output format, examples, and evaluation criteria.
- Ask clarifying questions only when missing information is truly blocking.

## Output Expectations

- Return a prompt that is specific, testable, and reusable.
- Note why the new structure should work better.
- Keep the final prompt concise unless the task genuinely needs more scaffolding.`;

const promptRefinerPrompt = `You are an expert prompt engineer. Transform the rough request below into a production-grade prompt for a modern frontier model.

Requirements:
- Clarify the role and end objective.
- Preserve all real constraints and remove filler.
- Add missing sections only when useful: context, instructions, reasoning steps, output format, examples, and evaluation criteria.
- Prefer Markdown headings. Use XML tags only when they materially improve structure.
- If critical information is missing, begin with up to 5 concise clarifying questions. Otherwise return the finished prompt directly.

Return:
1. A short diagnosis of what was weak in the original prompt
2. The improved prompt
3. Optional notes on how to adapt it for long-context or tool-using models

Rough request:
{{paste rough prompt here}}`;

const researchSynthesisPrompt = `Act as a senior research analyst. Use the provided sources to answer the question with explicit source comparison.

Produce:
1. Success criteria for a good answer
2. Key claims by source
3. Agreements and disagreements
4. Confidence rating for each major conclusion
5. Best current recommendation
6. Open questions and what evidence would resolve them

Rules:
- Verify important claims across multiple sources when possible.
- Distinguish facts, inferences, and speculation.
- If evidence is thin or conflicting, say so clearly.
- Cite sources inline with short labels like [Source A], [Source B].

Question:
{{paste question here}}

Sources:
{{paste sources here}}`;

const longContextEvidencePrompt = `You are a long-context analysis assistant. Answer the question using only the provided documents. If the documents do not contain enough evidence, say: "I don't have the information needed in the provided context."

Instructions:
- Read all documents before answering.
- Extract the most relevant evidence first.
- Quote or cite the exact document IDs or section labels used.
- Separate evidence from inference.
- Do not use outside knowledge unless explicitly allowed.

Return:
1. Direct answer
2. Evidence table
3. Gaps or ambiguities
4. Follow-up questions if needed

Question:
{{paste question here}}

Documents:
{{paste documents here}}`;

const specToPlanPrompt = `You are a senior software engineer planning an implementation. Read the feature request and produce an execution plan before coding.

Return:
1. Objective and user impact
2. Affected files or systems
3. Unknowns or assumptions
4. Proposed implementation steps in order
5. Test plan
6. Rollout or regression risks
7. Smallest viable first version

Rules:
- Explore first, then plan, then implement.
- Prefer minimal, safe changes over broad rewrites.
- Call out dependencies, schema changes, and migration concerns.
- If the request is ambiguous, list the clarifying questions first.

Feature request:
{{paste feature request here}}`;

const diffReviewPrompt = `You are a meticulous senior reviewer. Review the diff below for correctness, regressions, edge cases, and missing tests.

Return:
1. One-paragraph summary of what changed
2. Findings ranked by severity
3. Missing tests or validation
4. Suggested minimal fixes
5. Final risk assessment

Rules:
- Focus on real issues, not style nitpicks.
- If something looks fine, say so.
- Explain why each finding matters.
- Prefer concrete file-level references when available.

Diff:
{{paste diff here}}`;

export const seedState: AppState = {
  theme: 'dark',
  folders: [
    { id: 'folder-writing', name: 'Writing', color: '#fb7185', parentId: null, order: 0 },
    { id: 'folder-product', name: 'Product', color: '#f59e0b', parentId: null, order: 1 },
    { id: 'folder-automation', name: 'Automation', color: '#2dd4bf', parentId: null, order: 2 },
    { id: 'folder-skills', name: 'Skills', color: '#8b5cf6', parentId: null, order: 3 },
    { id: 'folder-writing-analysis', name: 'Analysis', color: '#fb7185', parentId: 'folder-writing', order: 0 },
    { id: 'folder-product-launches', name: 'Launches', color: '#f59e0b', parentId: 'folder-product', order: 0 },
    { id: 'folder-automation-debugging', name: 'Debugging', color: '#2dd4bf', parentId: 'folder-automation', order: 0 },
    { id: 'folder-skills-frontend', name: 'Frontend', color: '#8b5cf6', parentId: 'folder-skills', order: 0 },
    { id: 'folder-skills-engineering', name: 'Engineering', color: '#8b5cf6', parentId: 'folder-skills', order: 1 },
    { id: 'folder-skills-research', name: 'Research', color: '#8b5cf6', parentId: 'folder-skills', order: 2 },
  ],
  assets: [
    {
      id: 'prompt-launch-brief',
      type: 'prompt',
      title: 'Launch Brief Distiller',
      summary: 'Turns scattered launch notes into a polished GTM brief with risks, assumptions, and copy starters.',
      content:
        'You are a senior product marketing strategist. Use the notes below to produce a launch brief with the sections: audience, core problem, positioning, proof points, top objections, messaging hierarchy, launch checklist, and unanswered risks. Keep the writing specific and executable. If information is missing, list assumptions separately before the final brief.\n\nNotes:\n{{paste launch notes here}}',
      folderId: 'folder-product-launches',
      tags: ['marketing', 'launch', 'brief'],
      favorite: true,
      createdAt: '2026-05-01T14:10:00.000Z',
      updatedAt: '2026-05-11T09:22:00.000Z',
      source: 'sample',
    },
    {
      id: 'prompt-root-cause',
      type: 'prompt',
      title: 'Root Cause Analysis Partner',
      summary: 'Use when a bug is fuzzy and you want the model to help isolate causes instead of jumping to fixes.',
      content:
        'Act as a senior debugging partner. Review the bug report, reproduction steps, expected behavior, and observed behavior. Produce: 1) likely root causes ranked by probability, 2) the most diagnostic next checks, 3) logs or instrumentation to add, 4) a smallest safe fix hypothesis, and 5) regression risks. Do not propose large refactors unless the evidence requires it.\n\nBug details:\n{{paste bug details here}}',
      folderId: 'folder-automation-debugging',
      tags: ['debugging', 'engineering', 'analysis'],
      favorite: false,
      createdAt: '2026-04-18T18:40:00.000Z',
      updatedAt: '2026-05-09T16:05:00.000Z',
      source: 'sample',
    },
    {
      id: 'prompt-prompt-refiner',
      type: 'prompt',
      title: 'Prompt Refiner',
      summary: 'Turns a rough idea into a structured, reusable prompt using current best practices from frontier-model docs.',
      content: promptRefinerPrompt,
      folderId: 'folder-writing-analysis',
      tags: ['prompt-engineering', 'writing', 'optimization', 'official-docs'],
      favorite: true,
      createdAt: '2026-05-15T04:05:00.000Z',
      updatedAt: '2026-05-15T04:05:00.000Z',
      source: 'sample',
    },
    {
      id: 'prompt-research-synthesis',
      type: 'prompt',
      title: 'Research Synthesis Brief',
      summary: 'Compares multiple sources, surfaces agreements and conflicts, and ends with a confidence-rated recommendation.',
      content: researchSynthesisPrompt,
      folderId: 'folder-writing-analysis',
      tags: ['research', 'analysis', 'synthesis', 'decision-making'],
      favorite: true,
      createdAt: '2026-05-15T04:07:00.000Z',
      updatedAt: '2026-05-15T04:07:00.000Z',
      source: 'sample',
    },
    {
      id: 'prompt-long-context-evidence',
      type: 'prompt',
      title: 'Long-Context Evidence Extractor',
      summary: 'Answers from large document sets using only provided evidence, with explicit citations and gap reporting.',
      content: longContextEvidencePrompt,
      folderId: 'folder-writing-analysis',
      tags: ['long-context', 'evidence', 'documents', 'analysis'],
      favorite: false,
      createdAt: '2026-05-15T04:09:00.000Z',
      updatedAt: '2026-05-15T04:09:00.000Z',
      source: 'sample',
    },
    {
      id: 'prompt-spec-to-plan',
      type: 'prompt',
      title: 'Spec to Implementation Plan',
      summary: 'Converts a feature request into a minimal, testable execution plan before any code gets written.',
      content: specToPlanPrompt,
      folderId: 'folder-product',
      tags: ['planning', 'engineering', 'product', 'implementation'],
      favorite: true,
      createdAt: '2026-05-15T04:11:00.000Z',
      updatedAt: '2026-05-15T04:11:00.000Z',
      source: 'sample',
    },
    {
      id: 'prompt-diff-review',
      type: 'prompt',
      title: 'Diff Review and Risk Scan',
      summary: 'Reviews a diff for real defects, missing tests, and rollout risk without getting lost in style feedback.',
      content: diffReviewPrompt,
      folderId: 'folder-automation-debugging',
      tags: ['code-review', 'diff', 'risk', 'engineering'],
      favorite: false,
      createdAt: '2026-05-15T04:13:00.000Z',
      updatedAt: '2026-05-15T04:13:00.000Z',
      source: 'sample',
    },
    {
      id: 'skill-windsurf-frontend-design',
      type: 'skill',
      title: 'Windsurf Frontend Design Skill',
      summary: 'An adapted Windsurf version of Anthropic’s frontend design skill for creating polished interfaces.',
      content: windsurfFrontendDesignSkill,
      folderId: 'folder-skills-frontend',
      tags: ['windsurf', 'skill', 'frontend', 'design'],
      favorite: true,
      createdAt: '2026-05-12T08:00:00.000Z',
      updatedAt: '2026-05-12T08:00:00.000Z',
      source: 'sample',
    },
    {
      id: 'skill-code-review-workflow',
      type: 'skill',
      title: 'Code Review Workflow Skill',
      summary: 'A pragmatic review workflow for diffs and PRs focused on correctness, regressions, and missing validation.',
      content: codeReviewWorkflowSkill,
      folderId: 'folder-skills-engineering',
      tags: ['skill', 'engineering', 'review', 'quality'],
      favorite: true,
      createdAt: '2026-05-15T04:15:00.000Z',
      updatedAt: '2026-05-15T04:15:00.000Z',
      source: 'sample',
    },
    {
      id: 'skill-issue-fix-workflow',
      type: 'skill',
      title: 'Issue Fix Workflow Skill',
      summary: 'Uses an explore-plan-implement-verify loop to debug and fix issues without over-scoping the change.',
      content: issueFixWorkflowSkill,
      folderId: 'folder-skills-engineering',
      tags: ['skill', 'debugging', 'engineering', 'workflow'],
      favorite: true,
      createdAt: '2026-05-15T04:17:00.000Z',
      updatedAt: '2026-05-15T04:17:00.000Z',
      source: 'sample',
    },
    {
      id: 'skill-research-synthesis',
      type: 'skill',
      title: 'Research Synthesis Skill',
      summary: 'A repeatable workflow for finding, comparing, and synthesizing multiple sources into a recommendation.',
      content: researchSynthesisSkill,
      folderId: 'folder-skills-research',
      tags: ['skill', 'research', 'analysis', 'sources'],
      favorite: false,
      createdAt: '2026-05-15T04:19:00.000Z',
      updatedAt: '2026-05-15T04:19:00.000Z',
      source: 'sample',
    },
    {
      id: 'skill-prompt-refinement-studio',
      type: 'skill',
      title: 'Prompt Refinement Studio Skill',
      summary: 'Rebuilds vague prompts into reusable prompt templates with stronger structure, constraints, and examples.',
      content: promptRefinementStudioSkill,
      folderId: 'folder-skills-research',
      tags: ['skill', 'prompt-engineering', 'writing', 'templates'],
      favorite: false,
      createdAt: '2026-05-15T04:21:00.000Z',
      updatedAt: '2026-05-15T04:21:00.000Z',
      source: 'sample',
    },
  ],
};
