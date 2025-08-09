import { supabase } from './supabase';
import type { Project } from '@/store';

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

// 将前端的 Project 转换为可持久化的行对象（尽可能多字段）
function toDbRow(project: Project) {
  const row: Record<string, any> = {
    title: project.title,
    description: project.description,
    tech_stack: project.techStack,
    team_members: project.teamMembers,
    submitted_by: project.submittedBy,
    submitted_at: project.submittedAt instanceof Date
      ? project.submittedAt.toISOString()
      : new Date(project.submittedAt as any).toISOString(),
    demo_url: project.demoUrl ?? null,
    code_url: project.codeUrl ?? null,
    image_url: project.imageUrl ?? null,
    average_score: project.averageScore ?? 0,
    scores: project.scores ?? [],
    comments: project.comments ?? [],
  };

  // 仅当提供了合法的 UUID 时才发送 id；否则交由数据库生成
  if (project.id && typeof project.id === 'string' && isUuid(project.id)) {
    row.id = project.id;
  }

  return row;
}

async function attemptInsertWithAdaptivePayload(initialRow: Record<string, any>) {
  let row = { ...initialRow };
  const triedColumns = new Set<string>();

  for (let i = 0; i < 12; i++) {
    const { data, error } = await supabase.from('projects').insert(row).select('*').single();
    if (!error) return { data, error: null };

    const msg = (error?.message || '') as string;
    const match = msg.match(/Could not find the '([^']+)' column/);
    if (match && match[1]) {
      const missingCol = match[1];
      if (missingCol in row && !triedColumns.has(missingCol)) {
        delete row[missingCol];
        triedColumns.add(missingCol);
        continue;
      }
    }
    return { data: null, error };
  }

  return { data: null, error: new Error('Insert failed after multiple attempts') };
}

export async function insertProject(project: Project) {
  const row = toDbRow(project);
  const { data, error } = await attemptInsertWithAdaptivePayload(row);
  return { data, error } as { data: any; error: any };
}

export async function fetchProjects() {
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .order('submitted_at', { ascending: false });
  return { data, error } as { data: any[] | null; error: any };
}

export async function fetchProjectById(id: string) {
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .eq('id', id)
    .single();
  return { data, error } as { data: any | null; error: any };
} 