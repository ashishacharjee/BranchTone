import type {
  AudioAsset,
  Finding,
  FindingStatus,
  Passage,
  RouteResult,
  SimulationRun,
  ValidationRun,
} from '../types/branchtone';
import {
  getAllFindings,
  getAudioAssets,
  getPassages,
  getReportExportPayload,
  getRoutes,
  getStoryEdges,
} from './fixtures';
import type { CanonicalStoryIRResponse, ImportStoryPayload, SimulationBudgetParams } from './api';

/**
 * Deterministic static-host fallback helpers used strictly when `/api/v1/*` returns a
 * non-JSON HTTP 404 (e.g. static CDN hosting without Python FastAPI mounted).
 * Never runs when FastAPI returns JSON responses (including 4xx/5xx API errors).
 */
export function parseTweeStatic(projectId: string, payload: ImportStoryPayload): CanonicalStoryIRResponse {
  const blocks = payload.source_text.split(/^::\s*/m).filter((b) => b.trim().length > 0);
  const passages: Passage[] = [];
  const slugToId: Record<string, string> = {};
  const diagnostics: Array<{ severity: string; message: string }> = [];

  blocks.forEach((blk, idx) => {
    const lines = blk.split(/\r?\n/);
    const rawHeader = (lines[0] ?? `Passage_${String(idx + 1)}`).trim();
    const title = rawHeader.split('[')[0]?.trim() ?? rawHeader;
    const slug = title.replace(/\s+/g, '_');
    const body = lines.slice(1).join('\n').trim();
    const passageId = `P-${String(idx + 1).padStart(3, '0')}`;
    slugToId[title] = passageId;
    slugToId[slug] = passageId;

    const unsupported = body.match(/<<(?!(?:set|if|else|\/if)\b)[^>]+>>/g);
    if (unsupported) {
      diagnostics.push({
        severity: 'warning',
        message: `Unsupported macro in ${passageId}: ${unsupported[0]}`,
      });
    }

    passages.push({
      passage_id: passageId,
      source_name: title,
      title,
      raw_text: body,
      tags: [],
      source_start: null,
      source_end: null,
      outgoing_edge_ids: [],
      incoming_edge_ids: [],
      provenance: 'imported_source',
    });
  });

  const edges: Array<{ edge_id: string; source_passage_id: string; target_passage_id: string; choice_text: string }> = [];
  passages.forEach((p) => {
    const matches = p.raw_text.matchAll(/\[\[([^\]]+)\]\]/g);
    for (const m of matches) {
      const targetRaw = (m[1] || '').split('->').pop()?.trim() ?? '';
      const targetId = slugToId[targetRaw] ?? slugToId[targetRaw.replace(/\s+/g, '_')];
      if (targetId) {
        const edgeId = `edge_${p.passage_id}_${targetId}`;
        edges.push({
          edge_id: edgeId,
          source_passage_id: p.passage_id,
          target_passage_id: targetId,
          choice_text: targetRaw,
        });
      }
    }
  });

  return {
    project_id: projectId,
    story_version: {
      version_id: 'ver_static_import',
      version_label: payload.version_label ?? 'imported',
      source_filename: payload.filename,
      source_sha256: 'static-client-ast',
      story_format: 'twee_harlowe_subset',
      compilation_status: diagnostics.length > 0 ? 'warning' : 'success',
    },
    passages,
    edges,
    mutations: [],
    diagnostics,
  };
}

export function simulateRoutesStatic(projectId: string, params?: SimulationBudgetParams): SimulationRun {
  const demoRoutes = getRoutes();
  const routes: RouteResult[] = demoRoutes.map((r) => ({
    route_id: r.route_id,
    passage_path: r.passage_path,
    trace: r.passage_path.map((pid, idx) => ({
      step_index: idx,
      passage_id: pid,
      facts_before_entry: {},
      facts_after_events: {},
      triggered_cue_ids: [],
      event_ids: [],
    })),
    status: r.route_id === 'route_b' ? 'issues' : 'valid',
  }));

  return {
    simulation_id: `sim_static_${String(Date.now())}`,
    project_id: projectId,
    version_id: 'ver_the_last_signal_04',
    exploration_status: params?.max_depth ? 'bounded' : 'exhaustive',
    routes,
    cue_events: [],
    states_explored: getPassages().length + getStoryEdges().length,
    warnings: [],
    created_at: new Date().toISOString(),
    provenance: 'demo_fixture',
  };
}

export function createValidationRunStatic(projectId: string): ValidationRun {
  const findings = getAllFindings();
  return {
    run_id: 'run_the_last_signal_demo_v1',
    project_id: projectId,
    version_id: 'ver_the_last_signal_04',
    simulation_id: 'sim_static_demo',
    status: 'completed',
    total_findings: findings.length,
    findings,
    rule_counts: {
      RULE_REVEAL_PROTECTION: findings.length,
    },
    created_at: new Date().toISOString(),
    provenance: 'demo_fixture',
  };
}

export function updateFindingStatusStatic(findingId: string, status: FindingStatus): Finding {
  const all = getAllFindings();
  const existing = all.find((f) => f.finding_id === findingId) ?? all[0];
  return {
    ...existing,
    finding_id: findingId,
    status,
  };
}

export function getAudioAssetsStatic(): AudioAsset[] {
  return getAudioAssets();
}

export function getReportJsonStatic(): Record<string, unknown> {
  return getReportExportPayload();
}
