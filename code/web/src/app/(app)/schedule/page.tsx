'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { api } from '@/lib/api';
import { Header } from '@/components/header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Calendar, Clock, Plus, Loader2, Trash2, Play, Film, CheckCircle2, X } from 'lucide-react';

interface ScheduleRule {
  id: string;
  name: string;
  frequency: string;
  weekDays: string | null;
  intervalDays: number | null;
  time: string;
  timezone: string;
  isActive: boolean;
  createdAt: string;
}

interface TimelineDay {
  date: string;
  videos: Array<{ id: string; title: string; status: string; scheduledAt: string }>;
}

function frequencyLabel(freq: string): string {
  const labels: Record<string, string> = {
    daily: 'Todo dia',
    weekdays: 'Dias úteis',
    weekly: 'Semanal',
    interval: 'A cada N dias',
  };
  return labels[freq] ?? freq;
}

function dayLabels(days: string): string {
  const names = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  return days.split(',').map(Number).map((d) => names[d]).join(', ');
}

export default function SchedulePage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [rules, setRules] = useState<ScheduleRule[]>([]);
  const [timeline, setTimeline] = useState<TimelineDay[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    frequency: 'daily',
    weekDays: '',
    intervalDays: 3,
    time: '10:00',
  });
  const [creating, setCreating] = useState(false);
  const [applying, setApplying] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) router.replace('/');
  }, [user, loading, router]);

  useEffect(() => {
    if (!user) return;
    async function load() {
      try {
        const [r, t] = await Promise.all([
          api.schedule.list(),
          api.schedule.timeline(),
        ]);
        setRules(r as unknown as ScheduleRule[]);
        setTimeline(t as unknown as TimelineDay[]);
      } catch { /* API offline */ }
      setLoadingData(false);
    }
    load();
  }, [user]);

  async function handleCreate() {
    setCreating(true);
    try {
      await api.schedule.create({
        name: formData.name,
        frequency: formData.frequency,
        weekDays: formData.frequency === 'weekly' ? formData.weekDays : undefined,
        intervalDays: formData.frequency === 'interval' ? formData.intervalDays : undefined,
        time: formData.time,
      });
      setShowForm(false);
      setFormData({ name: '', frequency: 'daily', weekDays: '', intervalDays: 3, time: '10:00' });
      const r = await api.schedule.list();
      setRules(r as unknown as ScheduleRule[]);
    } catch { /* ignore */ }
    setCreating(false);
  }

  async function handleDelete(id: string) {
    try {
      await api.schedule.remove(id);
      setRules((prev) => prev.filter((r) => r.id !== id));
    } catch { /* ignore */ }
  }

  async function handleApply(id: string) {
    setApplying(id);
    try {
      await api.schedule.apply(id, 10);
      const [r, t] = await Promise.all([
        api.schedule.list(),
        api.schedule.timeline(),
      ]);
      setRules(r as unknown as ScheduleRule[]);
      setTimeline(t as unknown as TimelineDay[]);
    } catch { /* ignore */ }
    setApplying(null);
  }

  async function handleToggle(rule: ScheduleRule) {
    try {
      await api.schedule.update(rule.id, { isActive: !rule.isActive });
      setRules((prev) => prev.map((r) => r.id === rule.id ? { ...r, isActive: !r.isActive } : r));
    } catch { /* ignore */ }
  }

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="size-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="max-w-6xl mx-auto p-4 sm:p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-heading font-bold">Agendamento</h1>
            <p className="text-muted-foreground text-sm">
              Defina regras de publicação e veja a timeline.
            </p>
          </div>
          <Button onClick={() => setShowForm(!showForm)}>
            <Plus className="size-4" />
            Nova Regra
          </Button>
        </div>

        {showForm && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Nova Regra de Agendamento</CardTitle>
              <CardDescription>Vídeos na fila serão distribuídos nos slots disponíveis.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Nome da regra</label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ex: Publicação Seg-Sex"
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-1 block">Frequência</label>
                <select
                  value={formData.frequency}
                  onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
                  className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="daily">Todo dia</option>
                  <option value="weekdays">Dias úteis</option>
                  <option value="weekly">Dias específicos da semana</option>
                  <option value="interval">A cada N dias</option>
                </select>
              </div>

              {formData.frequency === 'weekly' && (
                <div>
                  <label className="text-sm font-medium mb-1 block">Dias da semana</label>
                  <div className="flex flex-wrap gap-2">
                    {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map((day, i) => {
                      const days = formData.weekDays ? formData.weekDays.split(',').map(Number) : [];
                      const selected = days.includes(i);
                      return (
                        <button
                          key={i}
                          onClick={() => {
                            const newDays = selected ? days.filter((d) => d !== i) : [...days, i];
                            setFormData({ ...formData, weekDays: newDays.join(',') });
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                            selected ? 'bg-primary text-primary-foreground border-primary' : 'bg-background border-border hover:border-primary'
                          }`}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {formData.frequency === 'interval' && (
                <div>
                  <label className="text-sm font-medium mb-1 block">Intervalo (dias)</label>
                  <Input
                    type="number"
                    min={1}
                    max={365}
                    value={formData.intervalDays}
                    onChange={(e) => setFormData({ ...formData, intervalDays: Number(e.target.value) })}
                  />
                </div>
              )}

              <div>
                <label className="text-sm font-medium mb-1 block">Horário</label>
                <Input
                  type="time"
                  value={formData.time}
                  onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                />
              </div>

              <div className="flex gap-2">
                <Button onClick={handleCreate} disabled={creating || !formData.name}>
                  {creating ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}
                  Criar Regra
                </Button>
                <Button variant="ghost" onClick={() => setShowForm(false)}>Cancelar</Button>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Regras</CardTitle>
              <CardDescription>{rules.length} regra(s) configurada(s)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {loadingData ? (
                <Loader2 className="size-5 animate-spin text-muted-foreground mx-auto" />
              ) : rules.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  Nenhuma regra ainda. Crie uma para começar.
                </p>
              ) : (
                rules.map((rule) => (
                  <div key={rule.id} className="rounded-lg border p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Clock className="size-4 text-primary" />
                        <span className="text-sm font-medium">{rule.name}</span>
                      </div>
                      <Badge variant={rule.isActive ? 'default' : 'secondary'}>
                        {rule.isActive ? 'Ativo' : 'Inativo'}
                      </Badge>
                    </div>

                    <div className="text-xs text-muted-foreground space-y-1">
                      <p>{frequencyLabel(rule.frequency)}</p>
                      {rule.weekDays && <p>{dayLabels(rule.weekDays)}</p>}
                      {rule.intervalDays && <p>A cada {rule.intervalDays} dia(s)</p>}
                      <p>Às {rule.time}</p>
                    </div>

                    <div className="flex gap-2 pt-1">
                      <Button size="sm" onClick={() => handleApply(rule.id)} disabled={applying === rule.id}>
                        {applying === rule.id ? <Loader2 className="size-3 animate-spin" /> : <Play className="size-3" />}
                        Aplicar
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => handleToggle(rule)}>
                        {rule.isActive ? 'Pausar' : 'Ativar'}
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handleDelete(rule.id)}>
                        <Trash2 className="size-3" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Timeline</CardTitle>
              <CardDescription>Próximos {timeline.length} dia(s) com vídeos agendados</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 max-h-[600px] overflow-y-auto">
              {loadingData ? (
                <Loader2 className="size-5 animate-spin text-muted-foreground mx-auto" />
              ) : timeline.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Calendar className="size-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">Nenhum vídeo agendado.</p>
                  <p className="text-xs">Crie uma regra e aplique aos vídeos na fila.</p>
                </div>
              ) : (
                timeline.map((day) => (
                  <div key={day.date} className="rounded-lg border p-3">
                    <p className="text-xs font-medium text-muted-foreground mb-2">
                      {new Date(day.date + 'T12:00:00').toLocaleDateString('pt-BR', {
                        weekday: 'long',
                        day: 'numeric',
                        month: 'long',
                      })}
                    </p>
                    <div className="space-y-1.5">
                      {day.videos.map((v) => (
                        <div key={v.id} className="flex items-center justify-between rounded-md bg-secondary/30 px-2.5 py-1.5">
                          <div className="flex items-center gap-2">
                            <Film className="size-3.5 text-muted-foreground" />
                            <span className="text-xs">{v.title}</span>
                          </div>
                          <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                            {v.scheduledAt ? new Date(v.scheduledAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : ''}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
