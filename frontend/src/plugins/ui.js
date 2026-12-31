import BaseButton from '@/components/ui/BaseButton.vue';
import BaseBadge from '@/components/ui/BaseBadge.vue';
import BaseModal from '@/components/ui/BaseModal.vue';
import BaseToast from '@/components/ui/BaseToast.vue';
import EmptyState from '@/components/ui/EmptyState.vue';
import ErrorState from '@/components/ui/ErrorState.vue';
import LoadingSkeleton from '@/components/ui/LoadingSkeleton.vue';
import SectionHeader from '@/components/ui/SectionHeader.vue';

/**
 * Registrasi komponen UI global.
 * Tampilan tiap komponen mengikuti token tema --ui-* pada elemen [data-theme].
 */
export default {
  install(app) {
    app.component('BaseButton', BaseButton);
    app.component('BaseBadge', BaseBadge);
    app.component('BaseModal', BaseModal);
    app.component('BaseToast', BaseToast);
    app.component('EmptyState', EmptyState);
    app.component('ErrorState', ErrorState);
    app.component('LoadingSkeleton', LoadingSkeleton);
    app.component('SectionHeader', SectionHeader);
  },
};
