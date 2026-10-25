// autocomplete.js
// Vue 3 (CDN) autocomplete component. Load AFTER vue.global.js.
// Registers a global const: AutocompleteInput
//
// Props:
//   modelValue   (String)  v-model value
//   items        (Array)   strings, or objects when labelKey is set
//   labelKey     (String)  key to show/search when items are objects (optional)
//   placeholder  (String)
//   strict       (Boolean) clear the input on blur if it doesn't match an item
//
// Emits:
//   update:modelValue  (text)
//   select             (the picked item)

const AutocompleteInput = {
  name: 'AutocompleteInput',
  props: {
    modelValue: { type: String, default: '' },
    items: { type: Array, default: () => [] },
    labelKey: { type: String, default: '' },
    placeholder: { type: String, default: 'Type to search...' },
    strict: { type: Boolean, default: false },
    required: { type: Boolean, default: false }
  },
  emits: ['update:modelValue', 'select'],
  data() {
    return { open: false, active: -1 }
  },
  computed: {
    filtered() {
      const q = this.modelValue.trim().toLowerCase()
      if (!q) return this.items
      return this.items.filter(i => this.label(i).toLowerCase().includes(q))
    }
  },
  methods: {
    label(item) {
      return String(this.labelKey ? item?.[this.labelKey] : item ?? '')
    },
    onInput(e) {
      this.$emit('update:modelValue', e.target.value)
      this.open = true
      this.active = -1
    },
    move(step) {
      if (!this.filtered.length) return
      this.open = true
      this.active = (this.active + step + this.filtered.length) % this.filtered.length
    },
    pick(item) {
      if (item === undefined) return
      this.$emit('update:modelValue', this.label(item))
      this.$emit('select', item)
      this.open = false
      this.active = -1
    },
    onBlur() {
      this.open = false
      if (this.strict && !this.items.some(i => this.label(i) === this.modelValue)) {
        this.$emit('update:modelValue', '')
      }
    }
  },
  template: `
    <div class="ac">
      <input
        class="form-control"
        :value="modelValue"
        :required="required"
        :placeholder="placeholder"
        autocomplete="off"
        @input="onInput"
        @focus="open = true"
        @blur="onBlur"
        @keydown.down.prevent="move(1)"
        @keydown.up.prevent="move(-1)"
        @keydown.enter.prevent="pick(filtered[active])"
        @keydown.esc="open = false"
      />
      <ul v-if="open && filtered.length">
        <li
          v-for="(item, i) in filtered"
          :key="i"
          :class="{ active: i === active }"
          @mousedown.prevent="pick(item)"
        >{{ label(item) }}</li>
      </ul>
    </div>
  `
}

// Minimal styles, injected once so you only need this one file.
;(function () {
  if (document.getElementById('ac-style')) return
  const s = document.createElement('style')
  s.id = 'ac-style'
  s.textContent = `
    .ac { position: relative; width: 100%; }
    .ac ul {
      position: absolute; left: 0; right: 0; top: 100%; margin: 2px 0 0; padding: .25rem 0;
      list-style: none; background: var(--bs-body-bg, #fff);
      border: 1px solid var(--bs-border-color, #dee2e6);
      border-radius: var(--bs-border-radius, .375rem);
      box-shadow: 0 .5rem 1rem rgba(0, 0, 0, .15);
      max-height: 220px; overflow-y: auto; z-index: 1055;
    }
    .ac li { padding: .375rem .75rem; cursor: pointer; color: var(--bs-body-color, #212529); }
    .ac li.active, .ac li:hover {
      background: var(--bs-primary, #0d6efd); color: #fff;
    }
  `
  document.head.appendChild(s)
})()