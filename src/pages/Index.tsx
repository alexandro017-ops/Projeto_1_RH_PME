import {
  Users,
  UserPlus,
  HeartPulse,
  CalendarOff,
  FileText,
  Calendar as CalendarIcon,
  AlertCircle,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Calendar } from '@/components/ui/calendar'
import useHrStore from '@/stores/useHrStore'

export default function Index() {
  const store = useHrStore()

  // Defensive array fallback via optional chaining / nullish coalescing
  const employees = store.employees ?? []
  const frequencies = store.frequencyRecords ?? []
  const benefits = store.benefits ?? []
  const activities = store.activities ?? []

  const activeEmployees = employees.filter((e) => e?.status === 'Ativo').length
  const pendingAbsences = frequencies.filter(
    (a) => a?.status === 'pending' || (a as any)?.status === 'Pendente',
  ).length

  const stats = [
    {
      title: 'Total Colaboradores',
      value: activeEmployees,
      icon: Users,
      desc: '+2 este mês',
      color: 'text-blue-500',
    },
    {
      title: 'Ausências Pendentes',
      value: pendingAbsences,
      icon: CalendarOff,
      desc: 'Requerem atenção',
      color: 'text-amber-500',
    },
    {
      title: 'Benefícios Ativos',
      value: benefits.length,
      icon: HeartPulse,
      desc: 'Gerenciados',
      color: 'text-emerald-500',
    },
    {
      title: 'Próx. Admissões',
      value: '1',
      icon: UserPlus,
      desc: 'Para próxima semana',
      color: 'text-indigo-500',
    },
  ]

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Visão Geral</h1>
          <p className="text-muted-foreground">
            Acompanhe os principais indicadores de RH da sua empresa.
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, i) => (
          <Card key={i} className="hover:shadow-md transition-shadow duration-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground mt-1">{stat.desc}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-1 lg:col-span-4 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              Atividade Recente
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {activities.length > 0 ? (
                activities.map((activity) => (
                  <div key={activity.id} className="flex items-start gap-4">
                    <div className="rounded-full bg-primary/10 p-2 shrink-0">
                      {activity.icon === 'user' && <UserPlus className="h-4 w-4 text-primary" />}
                      {activity.icon === 'file' && <FileText className="h-4 w-4 text-primary" />}
                      {activity.icon === 'calendar' && (
                        <CalendarOff className="h-4 w-4 text-primary" />
                      )}
                      {activity.icon === 'heart' && <HeartPulse className="h-4 w-4 text-primary" />}
                      {activity.icon === 'alert' && (
                        <AlertCircle className="h-4 w-4 text-destructive" />
                      )}
                    </div>
                    <div className="flex-1 space-y-1">
                      <p className="text-sm font-medium leading-none">{activity.title}</p>
                      <p className="text-sm text-muted-foreground">{activity.description}</p>
                    </div>
                    <div className="text-xs text-muted-foreground shrink-0">
                      {activity.timestamp}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-sm text-muted-foreground text-center py-4">
                  Nenhuma atividade recente.
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-1 lg:col-span-3 shadow-sm flex flex-col items-center">
          <CardHeader className="w-full">
            <CardTitle className="text-lg flex items-center gap-2">
              <CalendarIcon className="h-5 w-5 text-primary" />
              Calendário de Ausências
            </CardTitle>
          </CardHeader>
          <CardContent className="flex justify-center pb-6">
            <Calendar mode="single" selected={new Date()} className="rounded-md border shadow-sm" />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
