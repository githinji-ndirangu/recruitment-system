import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {useIsNarrow} from '../hooks/useMediaQuery'

/**
 * Responsive chart pieces for the dashboard. On phones the category charts turn
 * on their side — names down the left at a fixed width, counts at the bar ends —
 * so nine pipeline stages stay readable without a horizontal scroll. From 640px
 * up the bars stand upright and long names wrap onto two lines.
 */

/** Splits a label on its spaces so each line fits the axis. */
export function wrapLabel(value, maxChars = 12) {
  const text = String(value ?? '')
  // A slash is a natural break: "Rejected/ Withdrawn" reads better than one
  // 18-character word hanging past its column.
  const words = text.replace(/\//g, '/ ').split(' ')
  if (words.length === 1) return [text]

  const lines = []
  let line = ''
  for (const word of words) {
    if (!line) line = word
    else if (`${line} ${word}`.length <= maxChars) line = `${line} ${word}`
    else {
      lines.push(line)
      line = word
    }
  }
  if (line) lines.push(line)
  return lines
}

/** Bottom axis tick, wrapped under the category. */
function XWrapTick({x, y, payload, fill, maxChars, fontSize}) {
  const lines = wrapLabel(payload?.value, maxChars)
  return (
    <g transform={`translate(${x},${y})`}>
      <text textAnchor="middle" fill={fill} fontSize={fontSize}>
        {lines.map((line, index) => (
          <tspan key={`${line}-${index}`} x={0} dy={fontSize + 2}>
            {line}
          </tspan>
        ))}
      </text>
    </g>
  )
}

/** Category axis tick, right-aligned in the fixed label column. */
export function YWrapTick({x, y, payload, fill, maxChars, fontSize}) {
  const lines = wrapLabel(payload?.value, maxChars)
  const step = fontSize + 2
  const start = (-(lines.length - 1) * step) / 2 + 4
  return (
    <g transform={`translate(${x},${y})`}>
      <text textAnchor="end" fill={fill} fontSize={fontSize}>
        {lines.map((line, index) => (
          <tspan key={`${line}-${index}`} x={0} dy={index === 0 ? start : step}>
            {line}
          </tspan>
        ))}
      </text>
    </g>
  )
}

/**
 * The recruitment pipeline. One series, one colour; the shape only changes.
 */
export function PipelineChart({data, C}) {
  const narrow = useIsNarrow()

  if (!data || !data.length) return null

  if (narrow) {
    // 36px per stage keeps every label and bar at a comfortable height.
    return (
      <div style={{height: data.length * 36}}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{top: 4, right: 28, bottom: 4, left: 0}}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={C.grid} />
            <XAxis type="number" hide allowDecimals={false} />
            <YAxis
              type="category"
              dataKey="name"
              width={112}
              interval={0}
              tickLine={false}
              axisLine={false}
              tick={(props) => <YWrapTick {...props} fill={C.ticks} maxChars={16} fontSize={11} />}
            />
            <Tooltip contentStyle={C.tooltip} labelStyle={{color: C.tooltipLabel}} cursor={{fill: C.cursor}} />
            <Bar dataKey="Count" fill={C.series[0]} radius={[0, 4, 4, 0]} barSize={16}>
              <LabelList dataKey="Count" position="right" fill={C.ticks} fontSize={11} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    )
  }

  return (
    <div className="h-64">
      <ResponsiveContainer>
        <BarChart data={data} margin={{top: 8, right: 8, bottom: 4, left: 0}}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={C.grid} />
          <XAxis
            dataKey="name"
            interval={0}
            height={40}
            tickLine={false}
            axisLine={false}
            tick={(props) => <XWrapTick {...props} fill={C.ticks} maxChars={12} fontSize={11} />}
          />
          <YAxis tick={{fontSize: 11, fill: C.ticks}} tickLine={false} axisLine={false} allowDecimals={false} />
          <Tooltip contentStyle={C.tooltip} labelStyle={{color: C.tooltipLabel}} cursor={{fill: C.cursor}} />
          <Bar dataKey="Count" fill={C.series[0]} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

/** A single-series category chart (countries, categories) with the same switch. */
export function CategoryBarChart({data, dataKey, C, labelWidth = 96, rowHeight = 32, maxChars = 14}) {
  const narrow = useIsNarrow()

  if (!data || !data.length) return null

  if (narrow) {
    return (
      <div style={{height: data.length * rowHeight + 8}}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{top: 4, right: 28, bottom: 4, left: 0}}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={C.grid} />
            <XAxis type="number" hide allowDecimals={false} />
            <YAxis
              type="category"
              dataKey="name"
              width={labelWidth}
              interval={0}
              tickLine={false}
              axisLine={false}
              tick={(props) => <YWrapTick {...props} fill={C.ticks} maxChars={maxChars} fontSize={11} />}
            />
            <Tooltip contentStyle={C.tooltip} labelStyle={{color: C.tooltipLabel}} cursor={{fill: C.cursor}} />
            <Bar dataKey={dataKey} fill={C.series[0]} radius={[0, 4, 4, 0]} barSize={14}>
              <LabelList dataKey={dataKey} position="right" fill={C.ticks} fontSize={11} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    )
  }

  return (
    <div className="h-56">
      <ResponsiveContainer>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={C.grid} />
          <XAxis dataKey="name" tick={{fontSize: 11, fill: C.ticks}} tickLine={false} axisLine={false} />
          <YAxis tick={{fontSize: 11, fill: C.ticks}} tickLine={false} axisLine={false} allowDecimals={false} />
          <Tooltip contentStyle={C.tooltip} labelStyle={{color: C.tooltipLabel}} cursor={{fill: C.cursor}} />
          <Bar dataKey={dataKey} fill={C.series[0]} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
