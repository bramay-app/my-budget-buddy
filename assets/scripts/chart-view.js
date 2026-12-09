// chart-view.js
// Vue 3 (CDN) Chart.js component. Load AFTER vue.global.js and chart.js.
// Registers a global const: ChartView
//
// Props:
//   type      (String)  'bar' | 'line' | 'pie' | 'doughnut' | 'radar' | 'polarArea'  (default 'bar')
//   labels    (Array)   x-axis / slice labels
//   datasets  (Array)   [{ label, data, color? }]  color is optional (palette is used otherwise)
//   title     (String)  chart title (optional)
//   height    (Number)  height in px (default 300)
//   options   (Object)  extra Chart.js options, merged over the defaults (optional)
//
// The chart updates by itself when labels, datasets or options change.

const ChartView = {
  name: 'ChartView',
  props: {
    type: { type: String, default: 'bar' },
    labels: { type: Array, default: () => [] },
    datasets: { type: Array, default: () => [] },
    title: { type: String, default: '' },
    height: { type: Number, default: 300 },
    options: { type: Object, default: () => ({}) }
  },
  watch: {
    labels: { handler() { this.render() }, deep: true },
    datasets: { handler() { this.render() }, deep: true },
    options: { handler() { this.render() }, deep: true },
    title() { this.render() },
    type() {
      // a different chart type needs a fresh chart
      this.destroy()
      this.render()
    }
  },
  mounted() {
    this.render()
  },
  beforeUnmount() {
    this.destroy()
  },
  methods: {
    destroy() {
      if (this.chart) {
        this.chart.destroy()
        this.chart = null
      }
    },
    buildConfig() {
      const palette = ['#0d6efd', '#198754', '#ffc107', '#dc3545', '#0dcaf0', '#6f42c1', '#fd7e14', '#20c997', '#6c757d', '#d63384']
      const circular = ['pie', 'doughnut', 'polarArea'].includes(this.type)

      // plain copies, so Chart.js never touches Vue's reactive proxies
      const datasets = this.datasets.map((d, i) => {
        const data = Array.from(d.data || [])
        const color = d.color || palette[i % palette.length]
        return {
          ...d,
          data,
          backgroundColor: d.backgroundColor || (circular ? data.map((_, j) => palette[j % palette.length]) : color),
          borderColor: d.borderColor || (circular ? '#fff' : color)
        }
      })

      const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          title: { display: !!this.title, text: this.title },
          legend: { display: circular || datasets.length > 1 }
        },
        ...(circular ? {} : { scales: { y: { beginAtZero: true } } }),
        ...this.options
      }

      return { type: this.type, data: { labels: Array.from(this.labels), datasets }, options }
    },
    render() {
      if (typeof Chart === 'undefined') {
        console.error('ChartView: Chart.js is not loaded. Add the chart.js script before this file.')
        return
      }
      const cfg = this.buildConfig()

      if (this.chart) {
        this.chart.data = cfg.data
        this.chart.options = cfg.options
        this.chart.update()
      } else {
        this.chart = new Chart(this.$refs.canvas, cfg)
      }
    }
  },
  template: `
    <div :style="{ position: 'relative', width: '100%', height: height + 'px' }">
      <canvas ref="canvas"></canvas>
    </div>
  `
}
