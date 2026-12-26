<template>
  <AppModal @close="emit('close')" :show="show" :title="t('animations.add.list.label')" ghost-close size="lg">
    <div class="space-y-6">
      <AppTextarea
        id="animation-link-list"
        v-model="text"
        :autosize="false"
        :helper-text="t('animations.linkList.hint')"
        :label="t('animations.linkList.label')"
        :placeholder="PLACEHOLDER"
        :rows="7"
        monospace
      />

      <p v-if="parsed.unread.length" class="text-sm text-[var(--ad-rose-500)]">
        {{ t("animations.linkList.unread", { lines: parsed.unread.join(", ") }) }}
      </p>

      <div v-if="entries.length">
        <p class="adt-field-label">
          {{ t("animations.linkList.found", { count: ready.length }) }}
        </p>
        <ul class="max-h-72 overflow-y-auto rounded-[var(--ad-radius-lg)] bg-white/[.03]">
          <li
            v-for="(entry, index) in entries"
            :key="`${index}-${entry.url}`"
            class="flex items-center gap-3 border-b border-[var(--ad-border-subtle)] px-3 py-2 last:border-b-0"
          >
            <img :src="entry.url" alt="" class="h-12 w-20 shrink-0 rounded bg-black/40 object-cover" loading="lazy">
            <span class="min-w-0 flex-1">
              <span :title="entry.url" class="block truncate text-sm text-white">{{ entry.url }}</span>
              <span v-if="entry.problem" class="block text-xs text-[var(--ad-rose-500)]">{{ t(entry.problem) }}</span>
            </span>
            <TriggerChips :max="3" :triggers="entry.triggers" class="max-w-[45%] justify-end" />
          </li>
        </ul>
      </div>
    </div>

    <template #footer>
      <AppButton @click="emit('close')" auto>
        {{ t("common.cancel") }}
      </AppButton>
      <AppButton @click="save" :disabled="!ready.length" auto type="primary">
        {{ ready.length ? t("library.upload.addGifs", { count: ready.length }) : t("common.add") }}
      </AppButton>
    </template>
  </AppModal>
</template>

<script setup lang="ts">
import TriggerChips from "../Library/TriggerChips.vue";

import type { AnimationLink } from "@/utils/animation-links";
import type { MessageKey } from "@/utils/i18n";

import AppButton from "@/components/AppButton.vue";
import AppModal from "@/components/AppModal.vue";
import AppTextarea from "@/components/AppTextarea.vue";
import { parseAnimationLinks } from "@/utils/animation-links";
import { validateAnimationTriggers } from "@/utils/helpers";

/**
 * Adding many GIFs from the web at once, from a pasted list. Each line shows its
 * GIF and its triggers before anything is saved; one that can't be added says why
 * and is left out.
 */
const props = defineProps<{
  show: boolean;
  /** The links the set already shows, which aren't added again. */
  existing: string[];
}>();

const emit = defineEmits<{
  close: [];
  save: [ links: AnimationLink[] ];
}>();

/** An example of the format: the same in every language. */
const PLACEHOLDER = "180 https://example.com/180.gif 2.6\nbusted, 0 https://example.com/miss.gif";

const { t } = useI18n();

const text = ref("");

const parsed = computed(() => parseAnimationLinks(text.value));
const entries = computed(() => {
  const seen = new Set(props.existing);
  return parsed.value.links.map((link) => {
    const { validTriggers, invalidTriggers } = validateAnimationTriggers(link.triggers);
    let problem: MessageKey | undefined;
    if (!validTriggers.length || invalidTriggers.length) problem = "animations.linkList.badTrigger";
    else if (seen.has(link.url)) problem = "animations.linkList.known";
    if (!problem) seen.add(link.url);
    return { ...link, problem };
  });
});
const ready = computed(() => entries.value.filter(entry => !entry.problem));

watch(() => props.show, (show) => {
  if (show) text.value = "";
});

function save() {
  emit("save", ready.value.map(({ problem: _, ...link }) => link));
}
</script>
