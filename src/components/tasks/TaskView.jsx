import Card from '../common/Card'
import TaskForm from './TaskForm'
import TaskList from './TaskList'

export default function TaskView() {
  return (
    <Card className="w-full">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">任务</h2>
        <div className="text-xs text-neutral-400">双击任务名可编辑</div>
      </div>
      <TaskForm />
      <div className="mt-5">
        <TaskList />
      </div>
    </Card>
  )
}
