import Card from '../common/Card'
import StatsOverview from './StatsOverview'
import DailyBarChart from './DailyBarChart'
import FocusTrendLine from './FocusTrendLine'

export default function StatsView() {
  return (
    <div className="space-y-5">
      <Card>
        <h2 className="text-lg font-semibold mb-4">总览</h2>
        <StatsOverview />
      </Card>
      <Card>
        <h2 className="text-lg font-semibold mb-4">近 7 天番茄数</h2>
        <DailyBarChart />
      </Card>
      <Card>
        <h2 className="text-lg font-semibold mb-4">近 30 天专注时长</h2>
        <FocusTrendLine />
      </Card>
    </div>
  )
}
