import { AlertTriangle, CheckCircle2, FlaskConical, Info, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { SourceAudit, StudyContent } from "@/lib/trainer-types";
export function SourcesView({ data, audit }: { data: StudyContent; audit: SourceAudit | null }) {
  if (!audit) {
    return (
      <div className="empty-state">
        <RefreshCw className="animate-spin" />
        <h2>Загружаем аудит источников</h2>
      </div>
    );
  }
  return (
    <section className="sources-stack">
      <div className="science-notice">
        <FlaskConical />
        <div>
          <h2>Первоисточники стали основной учебной базой</h2>
          <p>
            Корпус из {data.meta.ticketCount} билетов дополнен 20 книгами и хрестоматиями. Сложные
            задания опираются на извлекаемые тексты. Визуальные сканы вынесены в отдельный статус ручной
            проверки.
          </p>
        </div>
      </div>

      <div className="audit-grid">
        {audit.checks.map((check) => (
          <article className={`audit-card severity-${check.severity}`} key={check.check}>
            {check.severity === "ok" ? <CheckCircle2 /> : <AlertTriangle />}
            <div>
              <h3>{check.check}</h3>
              <p>{check.result}</p>
            </div>
          </article>
        ))}
      </div>

      <div className="source-table-wrap">
        <div className="section-heading-row">
          <div>
            <p className="eyebrow">Учебная база</p>
            <h2>Роль каждого источника</h2>
          </div>
        </div>
        <div className="source-table" role="table" aria-label="Источники тренажёра">
          <div className="source-table-row source-table-head" role="row">
            <span role="columnheader">Файл</span>
            <span role="columnheader">Роль</span>
            <span role="columnheader">Статус</span>
          </div>
          {audit.sources.map((source) => (
            <div className="source-table-row" role="row" key={source.name}>
              <strong role="cell">{source.name}</strong>
              <span role="cell">
                <b className="source-label" aria-hidden>
                  Роль
                </b>
                {source.role}
              </span>
              <Badge variant="outline" role="cell">
                {source.decision}
              </Badge>
            </div>
          ))}
        </div>
      </div>

      <div className="risk-panel">
        <div className="case-section-title">
          <Info />
          <div>
            <h3>Ограничения</h3>
            <p>Их лучше помнить до экзамена, а не обнаруживать на нём.</p>
          </div>
        </div>
        <ul>
          {audit.openRisks.map((risk) => (
            <li key={risk}>{risk}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
