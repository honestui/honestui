import type { ComponentType } from "react";
import { AnimatedIndex } from "./animated-index";
import { AiIndex } from "./honest-ai/index";
import { ChartIndex } from "./chart-index";
import { ShaderIndex } from "./shader-index";

import accordion_controlled from "./default/examples/accordion-controlled";
import accordion_demo from "./default/examples/accordion-demo";
import accordion_disabled from "./default/examples/accordion-disabled";
import accordion_card from "./default/examples/accordion-in-card";
import accordion_leading_icon from "./default/examples/accordion-leading-icon";
import accordion_multiple from "./default/examples/accordion-multiple";
import accordion_single from "./default/examples/accordion-single";
import accordion_with_icons from "./default/examples/accordion-with-icons";
import alert_demo from "./default/examples/alert-demo";
import alert_dialog_demo from "./default/examples/alert-dialog-demo";
import alert_error from "./default/examples/alert-error";
import alert_success from "./default/examples/alert-success";
import alert_with_icon_action from "./default/examples/alert-with-icon-action";
import autocomplete_async from "./default/examples/autocomplete-async";
import autocomplete_autohighlight from "./default/examples/autocomplete-autohighlight";
import autocomplete_demo from "./default/examples/autocomplete-demo";
import autocomplete_form from "./default/examples/autocomplete-form";
import autocomplete_grouped from "./default/examples/autocomplete-grouped";
import autocomplete_inline from "./default/examples/autocomplete-inline";
import autocomplete_limit from "./default/examples/autocomplete-limit";
import autocomplete_with_trigger_clear from "./default/examples/autocomplete-with-trigger-clear";
import avatar_demo from "./default/examples/avatar-demo";
import avatar_fallback from "./default/examples/avatar-fallback";
import avatar_group from "./default/examples/avatar-group";
import avatar_menu from "./default/examples/avatar-menu";
import avatar_profile_badge from "./default/examples/avatar-profile-badge";
import avatar_radius from "./default/examples/avatar-radius";
import avatar_size from "./default/examples/avatar-size";
import avatar_status from "./default/examples/avatar-status";
import badge_demo from "./default/examples/badge-demo";
import badge_with_icon from "./default/examples/badge-with-icon";
import badge_with_link from "./default/examples/badge-with-link";
import breadcrumb_custom_separator from "./default/examples/breadcrumb-custom-separator";
import breadcrumb_demo from "./default/examples/breadcrumb-demo";
import button_async_action from "./default/examples/button-async-action";
import button_default from "./default/examples/button-default";
import button_demo from "./default/examples/button-demo";
import button_form_submit from "./default/examples/button-form-submit";
import button_long_text from "./default/examples/button-long-text";
import button_icon from "./default/examples/button-icon";
import button_with_icon from "./default/examples/button-with-icon";
import button_with_link from "./default/examples/button-with-link";
import card_demo from "./default/examples/card-demo";
import checkbox_card from "./default/examples/checkbox-card";
import checkbox_demo from "./default/examples/checkbox-demo";
import checkbox_form from "./default/examples/checkbox-form";
import checkbox_group_demo from "./default/examples/checkbox-group-demo";
import checkbox_group_form from "./default/examples/checkbox-group-form";
import checkbox_group_nested_parent from "./default/examples/checkbox-group-nested-parent";
import checkbox_group_parent from "./default/examples/checkbox-group-parent";
import checkbox_with_description from "./default/examples/checkbox-with-description";
import collapsible_demo from "./default/examples/collapsible-demo";
import combobox_demo from "./default/examples/combobox-demo";
import combobox_form from "./default/examples/combobox-form";
import combobox_grouped from "./default/examples/combobox-grouped";
import combobox_multiple from "./default/examples/combobox-multiple";
import combobox_with_clear from "./default/examples/combobox-with-clear";
import command_demo from "./default/examples/command-demo";
import command_dialog from "./default/examples/command-dialog";
import context_menu_demo from "./default/examples/context-menu-demo";
import context_menu_search from "./default/examples/context-menu-search";
import color_picker_controlled from "./default/examples/color-picker-controlled";
import color_picker_demo from "./default/examples/color-picker-demo";
import data_grid_columns from "./default/examples/data-grid-columns";
import data_grid_controlled from "./default/examples/data-grid-controlled";
import data_grid_demo from "./default/examples/data-grid-demo";
import data_grid_density from "./default/examples/data-grid-density";
import card_customization from "./default/examples/card-customization";
import control_size_comparison from "./default/examples/control-size-comparison";
import density_demo from "./default/examples/density-demo";
import density_nested from "./default/examples/density-nested";
import data_grid_editing from "./default/examples/data-grid-editing";
import data_grid_filters from "./default/examples/data-grid-filters";
import data_grid_selection from "./default/examples/data-grid-selection";
import data_grid_states from "./default/examples/data-grid-states";
import data_grid_virtualized from "./default/examples/data-grid-virtualized";
import data_table_custom_cells from "./default/examples/data-table-custom-cells";
import data_table_demo from "./default/examples/data-table-demo";
import data_table_empty from "./default/examples/data-table-empty";
import data_table_error from "./default/examples/data-table-error";
import data_table_loading from "./default/examples/data-table-loading";
import data_table_search_filters from "./default/examples/data-table-search-filters";
import data_table_selection from "./default/examples/data-table-selection";
import data_table_server from "./default/examples/data-table-server";
import date_range_picker_confirm from "./default/examples/date-range-picker-confirm";
import date_range_picker_controlled from "./default/examples/date-range-picker-controlled";
import date_range_picker_default from "./default/examples/date-range-picker-default";
import date_range_picker_demo from "./default/examples/date-range-picker-demo";
import date_range_picker_form from "./default/examples/date-range-picker-form";
import date_range_picker_limits from "./default/examples/date-range-picker-limits";
import date_range_picker_presets from "./default/examples/date-range-picker-presets";
import date_range_picker_single_month from "./default/examples/date-range-picker-single-month";
import filter_bar_demo from "./default/examples/filter-bar-demo";
import filter_bar_searchable from "./default/examples/filter-bar-searchable";
import filter_bar_number_range from "./default/examples/filter-bar-number-range";
import filter_bar_date_range from "./default/examples/filter-bar-date-range";
import filter_bar_text from "./default/examples/filter-bar-text";
import filter_bar_apply from "./default/examples/filter-bar-apply";
import filter_bar_async from "./default/examples/filter-bar-async";
import filter_bar_custom from "./default/examples/filter-bar-custom";
import filter_bar_controlled from "./default/examples/filter-bar-controlled";
import filter_bar_data_table from "./default/examples/filter-bar-data-table";
import file_upload_demo from "./default/examples/file-upload-demo";
import file_upload_selected from "./default/examples/file-upload-selected";
import file_upload_single from "./default/examples/file-upload-single";
import file_upload_button_only from "./default/examples/file-upload-button-only";
import file_upload_states from "./default/examples/file-upload-states";
import file_upload_rejected from "./default/examples/file-upload-rejected";
import file_upload_drag_over from "./default/examples/file-upload-drag-over";
import file_upload_disabled from "./default/examples/file-upload-disabled";
import file_upload_controlled from "./default/examples/file-upload-controlled";
import file_upload_validation from "./default/examples/file-upload-validation";
import file_upload_images from "./default/examples/file-upload-images";
import file_upload_paste from "./default/examples/file-upload-paste";
import file_upload_sources from "./default/examples/file-upload-sources";
import change_review_demo from "./default/examples/change-review-demo";
import change_review_decisions from "./default/examples/change-review-decisions";
import change_review_audit from "./default/examples/change-review-audit";
import change_review_nested from "./default/examples/change-review-nested";
import change_review_empty from "./default/examples/change-review-empty";
import paste_table_demo from "./default/examples/paste-table-demo";
import paste_table_validation from "./default/examples/paste-table-validation";
import paste_table_failure from "./default/examples/paste-table-failure";
import csv_column_mapper_demo from "./default/examples/csv-column-mapper-demo";
import csv_column_mapper_import_flow from "./default/examples/csv-column-mapper-import-flow";
import query_builder_demo from "./default/examples/query-builder-demo";
import query_builder_filter_bar from "./default/examples/query-builder-filter-bar";
import saved_views_demo from "./default/examples/saved-views-demo";
import saved_views_states from "./default/examples/saved-views-states";
import conflict_resolver_demo from "./default/examples/conflict-resolver-demo";
import conflict_resolver_groups from "./default/examples/conflict-resolver-groups";
import audit_log_demo from "./default/examples/audit-log-demo";
import audit_log_record from "./default/examples/audit-log-record";
import hotkey_recorder_demo from "./default/examples/hotkey-recorder-demo";
import hotkey_recorder_reserved from "./default/examples/hotkey-recorder-reserved";
import permission_matrix_demo from "./default/examples/permission-matrix-demo";
import permission_matrix_scopes from "./default/examples/permission-matrix-scopes";
import schedule_builder_cron from "./default/examples/schedule-builder-cron";
import schedule_builder_daylight from "./default/examples/schedule-builder-daylight";
import schedule_builder_demo from "./default/examples/schedule-builder-demo";
import secret_row_demo from "./default/examples/secret-row-demo";
import secret_row_states from "./default/examples/secret-row-states";
import undoable_action_demo from "./default/examples/undoable-action-demo";
import undoable_action_failure from "./default/examples/undoable-action-failure";
import onboarding_checklist_demo from "./default/examples/onboarding-checklist-demo";
import onboarding_checklist_complete from "./default/examples/onboarding-checklist-complete";
import async_action_demo from "./default/examples/async-action-demo";
import async_action_failure from "./default/examples/async-action-failure";
import async_action_cancel from "./default/examples/async-action-cancel";
import async_action_hook from "./default/examples/async-action-hook";
import overflow_toolbar_demo from "./default/examples/overflow-toolbar-demo";
import overflow_toolbar_priorities from "./default/examples/overflow-toolbar-priorities";
import overflow_toolbar_mixed from "./default/examples/overflow-toolbar-mixed";
import quantity_field_demo from "./default/examples/quantity-field-demo";
import quantity_field_storage from "./default/examples/quantity-field-storage";
import quantity_field_rounding from "./default/examples/quantity-field-rounding";
import quantity_field_form from "./default/examples/quantity-field-form";
import dialog_close_confirmation from "./default/examples/dialog-close-confirmation";
import dialog_demo from "./default/examples/dialog-demo";
import dialog_form_submit from "./default/examples/dialog-form-submit";
import dialog_from_menu from "./default/examples/dialog-from-menu";
import dialog_nested from "./default/examples/dialog-nested";
import empty_demo from "./default/examples/empty-demo";
import field_complete_form from "./default/examples/field-complete-form";
import field_demo from "./default/examples/field-demo";
import field_error from "./default/examples/field-error";
import field_select from "./default/examples/field-select";
import field_validity from "./default/examples/field-validity";
import fieldset_demo from "./default/examples/fieldset-demo";
import form_demo from "./default/examples/form-demo";
import form_zod from "./default/examples/form-zod";
import frame_demo from "./default/examples/frame-demo";
import gooey_toast_demo from "./default/examples/gooey-toast-demo";
import gooey_toast_promise from "./default/examples/gooey-toast-promise";
import gooey_toast_with_button from "./default/examples/gooey-toast-with-button";
import group_demo from "./default/examples/group-demo";
import group_with_input from "./default/examples/group-with-input";
import input_demo from "./default/examples/input-demo";
import input_file from "./default/examples/input-file";
import input_long_text from "./default/examples/input-long-text";
import input_rtl from "./default/examples/input-rtl";
import input_sizes from "./default/examples/input-sizes";
import input_states from "./default/examples/input-states";
import input_with_button from "./default/examples/input-with-button";
import input_with_label from "./default/examples/input-with-label";
import input_group_search from "./default/examples/input-group-search";
import input_group_textarea from "./default/examples/input-group-textarea";
import input_group_url from "./default/examples/input-group-url";
import kanban_list_kanban_demo from "./default/examples/kanban-list-kanban-demo";
import kanban_list_list_demo from "./default/examples/kanban-list-list-demo";
import menu_checkbox from "./default/examples/menu-checkbox";
import menu_close_on_click from "./default/examples/menu-close-on-click";
import menu_demo from "./default/examples/menu-demo";
import menu_hover from "./default/examples/menu-hover";
import menu_link from "./default/examples/menu-link";
import menu_nested from "./default/examples/menu-nested";
import menu_radio_group from "./default/examples/menu-radio-group";
import menu_scrollable from "./default/examples/menu-scrollable";
import meter_circular_sizes from "./default/examples/meter-circular-sizes";
import meter_circular_statuses from "./default/examples/meter-circular-statuses";
import meter_demo from "./default/examples/meter-demo";
import meter_simple from "./default/examples/meter-simple";
import meter_with_range from "./default/examples/meter-with-range";
import number_field_demo from "./default/examples/number-field-demo";
import number_field_form from "./default/examples/number-field-form";
import number_field_with_formatted_value from "./default/examples/number-field-with-formatted-value";
import number_field_with_range from "./default/examples/number-field-with-range";
import number_field_with_scrub from "./default/examples/number-field-with-scrub";
import number_field_with_step from "./default/examples/number-field-with-step";
import pagination_demo from "./default/examples/pagination-demo";
import popover_demo from "./default/examples/popover-demo";
import popover_with_close from "./default/examples/popover-with-close";
import preview_card_demo from "./default/examples/preview-card-demo";
import progress_demo from "./default/examples/progress-demo";
import progress_with_formatted_value from "./default/examples/progress-with-formatted-value";
import progress_with_label_value from "./default/examples/progress-with-label-value";
import radio_group_card from "./default/examples/radio-group-card";
import radio_group_demo from "./default/examples/radio-group-demo";
import radio_group_disabled from "./default/examples/radio-group-disabled";
import radio_group_form from "./default/examples/radio-group-form";
import radio_group_error from "./default/examples/radio-group-error";
import radio_group_with_description from "./default/examples/radio-group-with-description";
import scroll_area_both from "./default/examples/scroll-area-both";
import scroll_area_demo from "./default/examples/scroll-area-demo";
import scroll_area_horizontal from "./default/examples/scroll-area-horizontal";
import select_demo from "./default/examples/select-demo";
import select_disabled from "./default/examples/select-disabled";
import select_form from "./default/examples/select-form";
import select_multiple from "./default/examples/select-multiple";
import select_with_groups from "./default/examples/select-with-groups";
import separator_demo from "./default/examples/separator-demo";
import sheet_demo from "./default/examples/sheet-demo";
import sheet_position from "./default/examples/sheet-position";
import skeleton_demo from "./default/examples/skeleton-demo";
import skeleton_only from "./default/examples/skeleton-only";
import slider_demo from "./default/examples/slider-demo";
import slider_form from "./default/examples/slider-form";
import slider_disabled from "./default/examples/slider-disabled";
import slider_range from "./default/examples/slider-range";
import slider_vertical from "./default/examples/slider-vertical";
import switch_card from "./default/examples/switch-card";
import switch_demo from "./default/examples/switch-demo";
import switch_disabled from "./default/examples/switch-disabled";
import switch_form from "./default/examples/switch-form";
import switch_with_description from "./default/examples/switch-with-description";
import switch_pending from "./default/examples/switch-pending";
import table_demo from "./default/examples/table-demo";
import table_framed from "./default/examples/table-framed";
import tabs_demo from "./default/examples/tabs-demo";
import tabs_vertical from "./default/examples/tabs-vertical";
import textarea_demo from "./default/examples/textarea-demo";
import textarea_disabled from "./default/examples/textarea-disabled";
import textarea_form from "./default/examples/textarea-form";
import toast_demo from "./default/examples/toast-demo";
import toast_heights from "./default/examples/toast-heights";
import toast_loading from "./default/examples/toast-loading";
import toast_promise from "./default/examples/toast-promise";
import toast_with_action from "./default/examples/toast-with-action";
import toast_with_status from "./default/examples/toast-with-status";
import toggle_demo from "./default/examples/toggle-demo";
import toggle_disabled from "./default/examples/toggle-disabled";
import toggle_group_multiple from "./default/examples/toggle-group-multiple";
import toggle_group_with_disabled_item from "./default/examples/toggle-group-with-disabled-item";
import toggle_icon_group from "./default/examples/toggle-icon-group";
import toolbar_demo from "./default/examples/toolbar-demo";
import tooltip_demo from "./default/examples/tooltip-demo";
import tooltip_grouped from "./default/examples/tooltip-grouped";

import alert_billing_notice from "./default/examples/alert-billing-notice";
import badge_release_status from "./default/examples/badge-release-status";
import breadcrumb_workspace_path from "./default/examples/breadcrumb-workspace-path";
import card_metric_summary from "./default/examples/card-metric-summary";
import card_billing_plan from "./default/examples/card-billing-plan";
import card_image_feature from "./default/examples/card-image-feature";
import card_resource_link from "./default/examples/card-resource-link";
import card_team_member from "./default/examples/card-team-member";
import card_with_borders from "./default/examples/card-with-borders";
import collapsible_release_notes from "./default/examples/collapsible-release-notes";
import empty_inbox_zero from "./default/examples/empty-inbox-zero";
import empty_filtered_results from "./default/examples/empty-filtered-results";
import fieldset_notification_settings from "./default/examples/fieldset-notification-settings";
import fieldset_billing_address from "./default/examples/fieldset-billing-address";
import form_profile_card from "./default/examples/form-profile-card";
import form_newsletter from "./default/examples/form-newsletter";
import frame_stat_tiles from "./default/examples/frame-stat-tiles";
import frame_device_preview from "./default/examples/frame-device-preview";
import frame_code_output from "./default/examples/frame-code-output";
import group_toolbar_actions from "./default/examples/group-toolbar-actions";
import menu_project_actions from "./default/examples/menu-project-actions";
import meter_storage_quota from "./default/examples/meter-storage-quota";
import number_field_ticket_count from "./default/examples/number-field-ticket-count";
import pagination_compact from "./default/examples/pagination-compact";
import pagination_mini from "./default/examples/pagination-mini";
import pagination_results from "./default/examples/pagination-results";
import popover_account_summary from "./default/examples/popover-account-summary";
import popover_color_swatch from "./default/examples/popover-color-swatch";
import preview_card_repository from "./default/examples/preview-card-repository";
import preview_card_profile from "./default/examples/preview-card-profile";
import progress_onboarding from "./default/examples/progress-onboarding";
import radio_group_delivery from "./default/examples/radio-group-delivery";
import scroll_area_activity from "./default/examples/scroll-area-activity";
import separator_section_label from "./default/examples/separator-section-label";
import separator_vertical_stack from "./default/examples/separator-vertical-stack";
import sheet_checkout_summary from "./default/examples/sheet-checkout-summary";
import sheet_profile_editor from "./default/examples/sheet-profile-editor";
import skeleton_dashboard_card from "./default/examples/skeleton-dashboard-card";
import skeleton_chat_list from "./default/examples/skeleton-chat-list";
import table_invoice_list from "./default/examples/table-invoice-list";
import table_user_roles from "./default/examples/table-user-roles";
import tabs_settings from "./default/examples/tabs-settings";
import textarea_feedback from "./default/examples/textarea-feedback";
import toggle_view_mode from "./default/examples/toggle-view-mode";
import toolbar_canvas_controls from "./default/examples/toolbar-canvas-controls";
import toolbar_media_controls from "./default/examples/toolbar-media-controls";
import toolbar_density_controls from "./default/examples/toolbar-density-controls";
import tooltip_icon_row from "./default/examples/tooltip-icon-row";
import tooltip_keyboard_hints from "./default/examples/tooltip-keyboard-hints";
import menubar_demo from "./default/examples/menubar-demo";
import menubar_vertical from "./default/examples/menubar-vertical";
import navigation_menu_active_link from "./default/examples/navigation-menu-active-link";
import navigation_menu_demo from "./default/examples/navigation-menu-demo";
import navigation_menu_featured from "./default/examples/navigation-menu-featured";
import aspect_ratio_demo from "./default/examples/aspect-ratio-demo";
import aspect_ratio_gallery from "./default/examples/aspect-ratio-gallery";
import aspect_ratio_ratios from "./default/examples/aspect-ratio-ratios";
import calendar_demo from "./default/examples/calendar-demo";
import calendar_disabled_dates from "./default/examples/calendar-disabled-dates";
import calendar_dropdown from "./default/examples/calendar-dropdown";
import calendar_range from "./default/examples/calendar-range";
import native_select_demo from "./default/examples/native-select-demo";
import native_select_field from "./default/examples/native-select-field";
import native_select_groups from "./default/examples/native-select-groups";
import native_select_sizes from "./default/examples/native-select-sizes";
import drawer_action_sheet from "./default/examples/drawer-action-sheet";
import drawer_demo from "./default/examples/drawer-demo";
import drawer_side from "./default/examples/drawer-side";
import drawer_snap_points from "./default/examples/drawer-snap-points";
import otp_field_alphanumeric from "./default/examples/otp-field-alphanumeric";
import otp_field_demo from "./default/examples/otp-field-demo";
import otp_field_grouped from "./default/examples/otp-field-grouped";
import otp_field_invalid from "./default/examples/otp-field-invalid";
import spinner_button from "./default/examples/spinner-button";
import spinner_card from "./default/examples/spinner-card";
import spinner_demo from "./default/examples/spinner-demo";
import spinner_sizes from "./default/examples/spinner-sizes";
import carousel_demo from "./default/examples/carousel-demo";
import carousel_dots from "./default/examples/carousel-dots";
import carousel_multiple from "./default/examples/carousel-multiple";
import carousel_vertical from "./default/examples/carousel-vertical";
import resizable_collapsible from "./default/examples/resizable-collapsible";
import resizable_demo from "./default/examples/resizable-demo";
import resizable_vertical from "./default/examples/resizable-vertical";
import resizable_with_handle from "./default/examples/resizable-with-handle";
import async_action_states from "./default/examples/async-action-states";
import async_action_toast from "./default/examples/async-action-toast";
import combobox_sizes from "./default/examples/combobox-sizes";
import combobox_states from "./default/examples/combobox-states";
import combobox_async from "./default/examples/combobox-async";
import audit_log_actors from "./default/examples/audit-log-actors";
import audit_log_empty from "./default/examples/audit-log-empty";
import audit_log_language from "./default/examples/audit-log-language";
import change_review_list from "./default/examples/change-review-list";
import change_review_confirm from "./default/examples/change-review-confirm";
import conflict_resolver_no_conflicts from "./default/examples/conflict-resolver-no-conflicts";
import conflict_resolver_no_base from "./default/examples/conflict-resolver-no-base";
import conflict_resolver_save from "./default/examples/conflict-resolver-save";
import scroll_area_fade from "./default/examples/scroll-area-fade";
import select_sizes from "./default/examples/select-sizes";
import select_with_icons from "./default/examples/select-with-icons";
import select_searchable from "./default/examples/select-searchable";
import separator_variants from "./default/examples/separator-variants";
import separator_with_text from "./default/examples/separator-with-text";
import sheet_filters from "./default/examples/sheet-filters";
import skeleton_table from "./default/examples/skeleton-table";
import csv_column_mapper_problems from "./default/examples/csv-column-mapper-problems";
import csv_column_mapper_pending from "./default/examples/csv-column-mapper-pending";
import hotkey_recorder_states from "./default/examples/hotkey-recorder-states";
import hotkey_recorder_listen from "./default/examples/hotkey-recorder-listen";
import hotkey_recorder_keys from "./default/examples/hotkey-recorder-keys";
import onboarding_checklist_compact from "./default/examples/onboarding-checklist-compact";
import onboarding_checklist_automatic from "./default/examples/onboarding-checklist-automatic";
import alert_variants from "./default/examples/alert-variants";
import alert_error_list from "./default/examples/alert-error-list";
import alert_dialog_type_to_confirm from "./default/examples/alert-dialog-type-to-confirm";
import alert_dialog_async from "./default/examples/alert-dialog-async";
import kanban_list_board from "./default/examples/kanban-list-board";
import kanban_list_save_moves from "./default/examples/kanban-list-save-moves";
import menubar_editor from "./default/examples/menubar-editor";
import menubar_disabled from "./default/examples/menubar-disabled";
import meter_statuses from "./default/examples/meter-statuses";
import meter_plan_usage from "./default/examples/meter-plan-usage";
import native_select_states from "./default/examples/native-select-states";
import native_select_toolbar from "./default/examples/native-select-toolbar";
import navigation_menu_site_header from "./default/examples/navigation-menu-site-header";
import navigation_menu_vertical from "./default/examples/navigation-menu-vertical";
import number_field_sizes from "./default/examples/number-field-sizes";
import number_field_states from "./default/examples/number-field-states";
import otp_field_sizes from "./default/examples/otp-field-sizes";
import otp_field_states from "./default/examples/otp-field-states";
import otp_field_auto_verify from "./default/examples/otp-field-auto-verify";
import popover_placement from "./default/examples/popover-placement";
import popover_edit_name from "./default/examples/popover-edit-name";
import preview_card_shared from "./default/examples/preview-card-shared";
import preview_card_placement from "./default/examples/preview-card-placement";
import progress_indeterminate from "./default/examples/progress-indeterminate";
import progress_circular_sizes from "./default/examples/progress-circular-sizes";
import progress_upload_list from "./default/examples/progress-upload-list";
import resizable_nested from "./default/examples/resizable-nested";
import command_pages from "./default/examples/command-pages";
import command_sizes from "./default/examples/command-sizes";
import slider_sizes from "./default/examples/slider-sizes";
import slider_show_value from "./default/examples/slider-show-value";
import slider_commit from "./default/examples/slider-commit";
import slider_with_number_field from "./default/examples/slider-with-number-field";
import spinner_list from "./default/examples/spinner-list";
import switch_settings_list from "./default/examples/switch-settings-list";
import table_selection from "./default/examples/table-selection";
import table_sticky_header from "./default/examples/table-sticky-header";
import table_empty from "./default/examples/table-empty";
import tabs_variants from "./default/examples/tabs-variants";
import tabs_sizes from "./default/examples/tabs-sizes";
import tabs_with_icons from "./default/examples/tabs-with-icons";
import tabs_controlled from "./default/examples/tabs-controlled";
import textarea_sizes from "./default/examples/textarea-sizes";
import textarea_counter from "./default/examples/textarea-counter";
import textarea_autogrow from "./default/examples/textarea-autogrow";
import overflow_toolbar_widths from "./default/examples/overflow-toolbar-widths";
import permission_matrix_read_only from "./default/examples/permission-matrix-read-only";
import permission_matrix_save_error from "./default/examples/permission-matrix-save-error";
import aspect_ratio_cards from "./default/examples/aspect-ratio-cards";
import aspect_ratio_crop from "./default/examples/aspect-ratio-crop";
import autocomplete_sizes from "./default/examples/autocomplete-sizes";
import context_menu_file_rows from "./default/examples/context-menu-file-rows";
import query_builder_field_types from "./default/examples/query-builder-field-types";
import query_builder_states from "./default/examples/query-builder-states";
import toast_persistent from "./default/examples/toast-persistent";
import toggle_sizes from "./default/examples/toggle-sizes";
import toggle_group_vertical from "./default/examples/toggle-group-vertical";
import toolbar_disabled from "./default/examples/toolbar-disabled";
import tooltip_placement from "./default/examples/tooltip-placement";
import tooltip_truncated from "./default/examples/tooltip-truncated";
import tooltip_delay from "./default/examples/tooltip-delay";
import avatar_colors from "./default/examples/avatar-colors";
import badge_variants from "./default/examples/badge-variants";
import badge_sizes from "./default/examples/badge-sizes";
import badge_count from "./default/examples/badge-count";
import secret_row_single from "./default/examples/secret-row-single";
import secret_row_failures from "./default/examples/secret-row-failures";
import saved_views_save_error from "./default/examples/saved-views-save-error";
import saved_views_read_only from "./default/examples/saved-views-read-only";
import density_levels from "./default/examples/density-levels";
import breadcrumb_sizes from "./default/examples/breadcrumb-sizes";
import breadcrumb_sibling_menu from "./default/examples/breadcrumb-sibling-menu";
import breadcrumb_page_header from "./default/examples/breadcrumb-page-header";
import undoable_action_states from "./default/examples/undoable-action-states";
import undoable_action_flush from "./default/examples/undoable-action-flush";
import button_variants from "./default/examples/button-variants";
import button_sizes from "./default/examples/button-sizes";
import button_states from "./default/examples/button-states";
import dialog_scrolling from "./default/examples/dialog-scrolling";
import dialog_sizes from "./default/examples/dialog-sizes";
import calendar_multiple from "./default/examples/calendar-multiple";
import calendar_popover from "./default/examples/calendar-popover";
import card_variants from "./default/examples/card-variants";
import card_loading from "./default/examples/card-loading";
import carousel_loop from "./default/examples/carousel-loop";
import carousel_thumbnails from "./default/examples/carousel-thumbnails";
import checkbox_states from "./default/examples/checkbox-states";
import checkbox_sizes from "./default/examples/checkbox-sizes";
import data_table_density from "./default/examples/data-table-density";
import data_grid_edit_error from "./default/examples/data-grid-edit-error";
import data_grid_refresh from "./default/examples/data-grid-refresh";
import collapsible_advanced_settings from "./default/examples/collapsible-advanced-settings";
import collapsible_show_more from "./default/examples/collapsible-show-more";
import color_picker_formats from "./default/examples/color-picker-formats";
import color_picker_compact from "./default/examples/color-picker-compact";
import color_picker_popover from "./default/examples/color-picker-popover";
import date_range_picker_locale from "./default/examples/date-range-picker-locale";
import empty_invite_team from "./default/examples/empty-invite-team";
import filter_bar_types from "./default/examples/filter-bar-types";
import filter_bar_dependent from "./default/examples/filter-bar-dependent";
import paste_table_review from "./default/examples/paste-table-review";
import paste_table_limit from "./default/examples/paste-table-limit";
import quantity_field_states from "./default/examples/quantity-field-states";
import quantity_field_custom_units from "./default/examples/quantity-field-custom-units";
import schedule_builder_parts from "./default/examples/schedule-builder-parts";
import schedule_builder_job_list from "./default/examples/schedule-builder-job-list";
import field_controls from "./default/examples/field-controls";
import field_sizes from "./default/examples/field-sizes";
import field_states from "./default/examples/field-states";
import field_validate from "./default/examples/field-validate";
import fieldset_radio_group from "./default/examples/fieldset-radio-group";
import fieldset_disabled from "./default/examples/fieldset-disabled";
import form_server_error from "./default/examples/form-server-error";
import frame_panels from "./default/examples/frame-panels";
import group_split_button from "./default/examples/group-split-button";
import group_with_select from "./default/examples/group-with-select";
import group_sizes from "./default/examples/group-sizes";
import input_variants from "./default/examples/input-variants";
import input_types from "./default/examples/input-types";
import input_group_buttons from "./default/examples/input-group-buttons";
import input_group_states from "./default/examples/input-group-states";
import input_group_kbd from "./default/examples/input-group-kbd";
import label_wrapping from "./default/examples/label-wrapping";
import label_hints from "./default/examples/label-hints";
import label_disabled from "./default/examples/label-disabled";
import theme_scopes from "./default/examples/theme-scopes";
import theme_token_card from "./default/examples/theme-token-card";
import theme_type_scale from "./default/examples/theme-type-scale";
import icon_usage from "./default/examples/icon-usage";
import logo_usage from "./default/examples/logo-usage";
import vector_usage from "./default/examples/vector-usage";
import switch_sizes from "./default/examples/switch-sizes";
import switch_icons from "./default/examples/switch-icons";
import slider_marks from "./default/examples/slider-marks";
import meter_segments from "./default/examples/meter-segments";
import badge_colors from "./default/examples/badge-colors";
import badge_removable from "./default/examples/badge-removable";
import field_horizontal from "./default/examples/field-horizontal";
import group_vertical from "./default/examples/group-vertical";
import skeleton_animations from "./default/examples/skeleton-animations";
import empty_compact from "./default/examples/empty-compact";
import menu_account from "./default/examples/menu-account";
import context_menu_view_options from "./default/examples/context-menu-view-options";
import command_footer from "./default/examples/command-footer";
import dialog_mobile_sheet from "./default/examples/dialog-mobile-sheet";
import sheet_sizes from "./default/examples/sheet-sizes";
import alert_dialog_media from "./default/examples/alert-dialog-media";
import alert_dismissible from "./default/examples/alert-dismissible";
import accordion_variants from "./default/examples/accordion-variants";
import combobox_picker from "./default/examples/combobox-picker";
import pagination_full from "./default/examples/pagination-full";
import table_sortable from "./default/examples/table-sortable";
import table_pinned_column from "./default/examples/table-pinned-column";
import tabs_scrollable from "./default/examples/tabs-scrollable";
import number_field_stacked from "./default/examples/number-field-stacked";
import color_picker_swatches from "./default/examples/color-picker-swatches";
import calendar_presets from "./default/examples/calendar-presets";
import calendar_events from "./default/examples/calendar-events";
import progress_statuses from "./default/examples/progress-statuses";
import carousel_autoplay from "./default/examples/carousel-autoplay";
import radio_group_sizes from "./default/examples/radio-group-sizes";

export const Index: Record<string, { component: ComponentType }> = {
  ...AnimatedIndex,
  ...AiIndex,
  ...ChartIndex,
  ...ShaderIndex,
  "accordion-card": { component: accordion_card },
  "alert-billing-notice": { component: alert_billing_notice },
  "badge-release-status": { component: badge_release_status },
  "breadcrumb-workspace-path": { component: breadcrumb_workspace_path },
  "card-metric-summary": { component: card_metric_summary },
  "card-billing-plan": { component: card_billing_plan },
  "card-image-feature": { component: card_image_feature },
  "card-resource-link": { component: card_resource_link },
  "card-team-member": { component: card_team_member },
  "card-with-borders": { component: card_with_borders },
  "collapsible-release-notes": { component: collapsible_release_notes },
  "empty-inbox-zero": { component: empty_inbox_zero },
  "empty-filtered-results": { component: empty_filtered_results },
  "fieldset-notification-settings": {
    component: fieldset_notification_settings,
  },
  "fieldset-billing-address": { component: fieldset_billing_address },
  "form-profile-card": { component: form_profile_card },
  "form-newsletter": { component: form_newsletter },
  "frame-stat-tiles": { component: frame_stat_tiles },
  "frame-device-preview": { component: frame_device_preview },
  "frame-code-output": { component: frame_code_output },
  "group-toolbar-actions": { component: group_toolbar_actions },
  "menu-project-actions": { component: menu_project_actions },
  "meter-storage-quota": { component: meter_storage_quota },
  "number-field-ticket-count": { component: number_field_ticket_count },
  "pagination-compact": { component: pagination_compact },
  "pagination-mini": { component: pagination_mini },
  "pagination-results": { component: pagination_results },
  "popover-account-summary": { component: popover_account_summary },
  "popover-color-swatch": { component: popover_color_swatch },
  "preview-card-repository": { component: preview_card_repository },
  "preview-card-profile": { component: preview_card_profile },
  "progress-onboarding": { component: progress_onboarding },
  "radio-group-delivery": { component: radio_group_delivery },
  "scroll-area-activity": { component: scroll_area_activity },
  "separator-section-label": { component: separator_section_label },
  "separator-vertical-stack": { component: separator_vertical_stack },
  "sheet-checkout-summary": { component: sheet_checkout_summary },
  "sheet-profile-editor": { component: sheet_profile_editor },
  "skeleton-dashboard-card": { component: skeleton_dashboard_card },
  "skeleton-chat-list": { component: skeleton_chat_list },
  "table-invoice-list": { component: table_invoice_list },
  "table-user-roles": { component: table_user_roles },
  "tabs-settings": { component: tabs_settings },
  "textarea-feedback": { component: textarea_feedback },
  "toggle-view-mode": { component: toggle_view_mode },
  "toolbar-canvas-controls": { component: toolbar_canvas_controls },
  "toolbar-media-controls": { component: toolbar_media_controls },
  "toolbar-density-controls": { component: toolbar_density_controls },
  "tooltip-icon-row": { component: tooltip_icon_row },
  "tooltip-keyboard-hints": { component: tooltip_keyboard_hints },
  "accordion-controlled": { component: accordion_controlled },
  "accordion-demo": { component: accordion_demo },
  "accordion-disabled": { component: accordion_disabled },
  "accordion-in-card": { component: accordion_card },
  "accordion-leading-icon": { component: accordion_leading_icon },
  "accordion-multiple": { component: accordion_multiple },
  "accordion-single": { component: accordion_single },
  "accordion-with-icons": { component: accordion_with_icons },
  "alert-demo": { component: alert_demo },
  "alert-dialog-demo": { component: alert_dialog_demo },
  "alert-error": { component: alert_error },
  "alert-success": { component: alert_success },
  "alert-with-icon-action": { component: alert_with_icon_action },
  "autocomplete-async": { component: autocomplete_async },
  "autocomplete-autohighlight": { component: autocomplete_autohighlight },
  "autocomplete-demo": { component: autocomplete_demo },
  "autocomplete-form": { component: autocomplete_form },
  "autocomplete-grouped": { component: autocomplete_grouped },
  "autocomplete-inline": { component: autocomplete_inline },
  "autocomplete-limit": { component: autocomplete_limit },
  "autocomplete-with-trigger-clear": {
    component: autocomplete_with_trigger_clear,
  },
  "avatar-demo": { component: avatar_demo },
  "avatar-fallback": { component: avatar_fallback },
  "avatar-group": { component: avatar_group },
  "avatar-menu": { component: avatar_menu },
  "avatar-profile-badge": { component: avatar_profile_badge },
  "avatar-radius": { component: avatar_radius },
  "avatar-size": { component: avatar_size },
  "avatar-status": { component: avatar_status },
  "badge-demo": { component: badge_demo },
  "badge-with-icon": { component: badge_with_icon },
  "badge-with-link": { component: badge_with_link },
  "breadcrumb-custom-separator": { component: breadcrumb_custom_separator },
  "breadcrumb-demo": { component: breadcrumb_demo },
  "button-async-action": { component: button_async_action },
  "button-default": { component: button_default },
  "async-action-states": { component: async_action_states },
  "async-action-toast": { component: async_action_toast },
  "combobox-sizes": { component: combobox_sizes },
  "combobox-states": { component: combobox_states },
  "combobox-async": { component: combobox_async },
  "audit-log-actors": { component: audit_log_actors },
  "audit-log-empty": { component: audit_log_empty },
  "audit-log-language": { component: audit_log_language },
  "change-review-list": { component: change_review_list },
  "change-review-confirm": { component: change_review_confirm },
  "conflict-resolver-no-conflicts": { component: conflict_resolver_no_conflicts },
  "conflict-resolver-no-base": { component: conflict_resolver_no_base },
  "conflict-resolver-save": { component: conflict_resolver_save },
  "scroll-area-fade": { component: scroll_area_fade },
  "select-sizes": { component: select_sizes },
  "select-with-icons": { component: select_with_icons },
  "select-searchable": { component: select_searchable },
  "separator-variants": { component: separator_variants },
  "separator-with-text": { component: separator_with_text },
  "sheet-filters": { component: sheet_filters },
  "skeleton-table": { component: skeleton_table },
  "csv-column-mapper-problems": { component: csv_column_mapper_problems },
  "csv-column-mapper-pending": { component: csv_column_mapper_pending },
  "hotkey-recorder-states": { component: hotkey_recorder_states },
  "hotkey-recorder-listen": { component: hotkey_recorder_listen },
  "hotkey-recorder-keys": { component: hotkey_recorder_keys },
  "onboarding-checklist-compact": { component: onboarding_checklist_compact },
  "onboarding-checklist-automatic": { component: onboarding_checklist_automatic },
  "alert-variants": { component: alert_variants },
  "alert-error-list": { component: alert_error_list },
  "alert-dialog-type-to-confirm": { component: alert_dialog_type_to_confirm },
  "alert-dialog-async": { component: alert_dialog_async },
  "kanban-list-board": { component: kanban_list_board },
  "kanban-list-save-moves": { component: kanban_list_save_moves },
  "menubar-editor": { component: menubar_editor },
  "menubar-disabled": { component: menubar_disabled },
  "meter-statuses": { component: meter_statuses },
  "meter-plan-usage": { component: meter_plan_usage },
  "native-select-states": { component: native_select_states },
  "native-select-toolbar": { component: native_select_toolbar },
  "navigation-menu-site-header": { component: navigation_menu_site_header },
  "navigation-menu-vertical": { component: navigation_menu_vertical },
  "number-field-sizes": { component: number_field_sizes },
  "number-field-states": { component: number_field_states },
  "otp-field-sizes": { component: otp_field_sizes },
  "otp-field-states": { component: otp_field_states },
  "otp-field-auto-verify": { component: otp_field_auto_verify },
  "popover-placement": { component: popover_placement },
  "popover-edit-name": { component: popover_edit_name },
  "preview-card-shared": { component: preview_card_shared },
  "preview-card-placement": { component: preview_card_placement },
  "progress-indeterminate": { component: progress_indeterminate },
  "progress-circular-sizes": { component: progress_circular_sizes },
  "progress-upload-list": { component: progress_upload_list },
  "resizable-nested": { component: resizable_nested },
  "command-pages": { component: command_pages },
  "command-sizes": { component: command_sizes },
  "slider-sizes": { component: slider_sizes },
  "slider-show-value": { component: slider_show_value },
  "slider-commit": { component: slider_commit },
  "slider-with-number-field": { component: slider_with_number_field },
  "spinner-list": { component: spinner_list },
  "switch-settings-list": { component: switch_settings_list },
  "radio-group-sizes": { component: radio_group_sizes },
  "carousel-autoplay": { component: carousel_autoplay },
  "progress-statuses": { component: progress_statuses },
  "calendar-events": { component: calendar_events },
  "calendar-presets": { component: calendar_presets },
  "color-picker-swatches": { component: color_picker_swatches },
  "number-field-stacked": { component: number_field_stacked },
  "tabs-scrollable": { component: tabs_scrollable },
  "table-pinned-column": { component: table_pinned_column },
  "table-sortable": { component: table_sortable },
  "pagination-full": { component: pagination_full },
  "combobox-picker": { component: combobox_picker },
  "accordion-variants": { component: accordion_variants },
  "alert-dismissible": { component: alert_dismissible },
  "alert-dialog-media": { component: alert_dialog_media },
  "sheet-sizes": { component: sheet_sizes },
  "dialog-mobile-sheet": { component: dialog_mobile_sheet },
  "command-footer": { component: command_footer },
  "context-menu-view-options": { component: context_menu_view_options },
  "menu-account": { component: menu_account },
  "empty-compact": { component: empty_compact },
  "skeleton-animations": { component: skeleton_animations },
  "group-vertical": { component: group_vertical },
  "field-horizontal": { component: field_horizontal },
  "badge-removable": { component: badge_removable },
  "badge-colors": { component: badge_colors },
  "meter-segments": { component: meter_segments },
  "slider-marks": { component: slider_marks },
  "switch-icons": { component: switch_icons },
  "switch-sizes": { component: switch_sizes },
  "table-selection": { component: table_selection },
  "table-sticky-header": { component: table_sticky_header },
  "table-empty": { component: table_empty },
  "tabs-variants": { component: tabs_variants },
  "tabs-sizes": { component: tabs_sizes },
  "tabs-with-icons": { component: tabs_with_icons },
  "tabs-controlled": { component: tabs_controlled },
  "textarea-sizes": { component: textarea_sizes },
  "textarea-counter": { component: textarea_counter },
  "textarea-autogrow": { component: textarea_autogrow },
  "overflow-toolbar-widths": { component: overflow_toolbar_widths },
  "permission-matrix-read-only": { component: permission_matrix_read_only },
  "permission-matrix-save-error": { component: permission_matrix_save_error },
  "aspect-ratio-cards": { component: aspect_ratio_cards },
  "aspect-ratio-crop": { component: aspect_ratio_crop },
  "autocomplete-sizes": { component: autocomplete_sizes },
  "context-menu-file-rows": { component: context_menu_file_rows },
  "query-builder-field-types": { component: query_builder_field_types },
  "query-builder-states": { component: query_builder_states },
  "toast-persistent": { component: toast_persistent },
  "toggle-sizes": { component: toggle_sizes },
  "toggle-group-vertical": { component: toggle_group_vertical },
  "toolbar-disabled": { component: toolbar_disabled },
  "tooltip-placement": { component: tooltip_placement },
  "tooltip-truncated": { component: tooltip_truncated },
  "tooltip-delay": { component: tooltip_delay },
  "avatar-colors": { component: avatar_colors },
  "badge-variants": { component: badge_variants },
  "badge-sizes": { component: badge_sizes },
  "badge-count": { component: badge_count },
  "secret-row-single": { component: secret_row_single },
  "secret-row-failures": { component: secret_row_failures },
  "saved-views-save-error": { component: saved_views_save_error },
  "saved-views-read-only": { component: saved_views_read_only },
  "density-levels": { component: density_levels },
  "breadcrumb-sizes": { component: breadcrumb_sizes },
  "breadcrumb-sibling-menu": { component: breadcrumb_sibling_menu },
  "breadcrumb-page-header": { component: breadcrumb_page_header },
  "undoable-action-states": { component: undoable_action_states },
  "undoable-action-flush": { component: undoable_action_flush },
  "button-variants": { component: button_variants },
  "button-sizes": { component: button_sizes },
  "button-states": { component: button_states },
  "dialog-scrolling": { component: dialog_scrolling },
  "dialog-sizes": { component: dialog_sizes },
  "calendar-multiple": { component: calendar_multiple },
  "calendar-popover": { component: calendar_popover },
  "card-variants": { component: card_variants },
  "card-loading": { component: card_loading },
  "carousel-loop": { component: carousel_loop },
  "carousel-thumbnails": { component: carousel_thumbnails },
  "checkbox-states": { component: checkbox_states },
  "checkbox-sizes": { component: checkbox_sizes },
  "data-table-density": { component: data_table_density },
  "data-grid-edit-error": { component: data_grid_edit_error },
  "data-grid-refresh": { component: data_grid_refresh },
  "collapsible-advanced-settings": { component: collapsible_advanced_settings },
  "collapsible-show-more": { component: collapsible_show_more },
  "color-picker-formats": { component: color_picker_formats },
  "color-picker-compact": { component: color_picker_compact },
  "color-picker-popover": { component: color_picker_popover },
  "date-range-picker-locale": { component: date_range_picker_locale },
  "empty-invite-team": { component: empty_invite_team },
  "filter-bar-types": { component: filter_bar_types },
  "filter-bar-dependent": { component: filter_bar_dependent },
  "paste-table-review": { component: paste_table_review },
  "paste-table-limit": { component: paste_table_limit },
  "quantity-field-states": { component: quantity_field_states },
  "quantity-field-custom-units": { component: quantity_field_custom_units },
  "schedule-builder-parts": { component: schedule_builder_parts },
  "schedule-builder-job-list": { component: schedule_builder_job_list },
  "field-controls": { component: field_controls },
  "field-sizes": { component: field_sizes },
  "field-states": { component: field_states },
  "field-validate": { component: field_validate },
  "fieldset-radio-group": { component: fieldset_radio_group },
  "fieldset-disabled": { component: fieldset_disabled },
  "form-server-error": { component: form_server_error },
  "frame-panels": { component: frame_panels },
  "group-split-button": { component: group_split_button },
  "group-with-select": { component: group_with_select },
  "group-sizes": { component: group_sizes },
  "input-variants": { component: input_variants },
  "input-types": { component: input_types },
  "input-group-buttons": { component: input_group_buttons },
  "input-group-states": { component: input_group_states },
  "input-group-kbd": { component: input_group_kbd },
  "label-wrapping": { component: label_wrapping },
  "label-hints": { component: label_hints },
  "label-disabled": { component: label_disabled },
  "theme-scopes": { component: theme_scopes },
  "theme-token-card": { component: theme_token_card },
  "theme-type-scale": { component: theme_type_scale },
  "icon-usage": { component: icon_usage },
  "logo-usage": { component: logo_usage },
  "vector-usage": { component: vector_usage },
  "button-demo": { component: button_demo },
  "button-form-submit": { component: button_form_submit },
  "button-long-text": { component: button_long_text },
  "button-icon": { component: button_icon },
  "button-with-icon": { component: button_with_icon },
  "button-with-link": { component: button_with_link },
  "card-demo": { component: card_demo },
  "checkbox-card": { component: checkbox_card },
  "checkbox-demo": { component: checkbox_demo },
  "checkbox-form": { component: checkbox_form },
  "checkbox-group-demo": { component: checkbox_group_demo },
  "checkbox-group-form": { component: checkbox_group_form },
  "checkbox-group-nested-parent": { component: checkbox_group_nested_parent },
  "checkbox-group-parent": { component: checkbox_group_parent },
  "checkbox-with-description": { component: checkbox_with_description },
  "collapsible-demo": { component: collapsible_demo },
  "combobox-demo": { component: combobox_demo },
  "combobox-form": { component: combobox_form },
  "combobox-grouped": { component: combobox_grouped },
  "combobox-multiple": { component: combobox_multiple },
  "combobox-with-clear": { component: combobox_with_clear },
  "command-demo": { component: command_demo },
  "command-dialog": { component: command_dialog },
  "context-menu-demo": { component: context_menu_demo },
  "context-menu-search": { component: context_menu_search },
  "color-picker-controlled": { component: color_picker_controlled },
  "color-picker-demo": { component: color_picker_demo },
  "data-grid-columns": { component: data_grid_columns },
  "data-grid-controlled": { component: data_grid_controlled },
  "data-grid-demo": { component: data_grid_demo },
  "data-grid-density": { component: data_grid_density },
  "card-customization": { component: card_customization },
  "control-size-comparison": { component: control_size_comparison },
  "density-demo": { component: density_demo },
  "density-nested": { component: density_nested },
  "data-grid-editing": { component: data_grid_editing },
  "data-grid-filters": { component: data_grid_filters },
  "data-grid-selection": { component: data_grid_selection },
  "data-grid-states": { component: data_grid_states },
  "data-grid-virtualized": { component: data_grid_virtualized },
  "data-table-custom-cells": { component: data_table_custom_cells },
  "data-table-demo": { component: data_table_demo },
  "data-table-empty": { component: data_table_empty },
  "data-table-error": { component: data_table_error },
  "data-table-loading": { component: data_table_loading },
  "data-table-search-filters": { component: data_table_search_filters },
  "data-table-selection": { component: data_table_selection },
  "data-table-server": { component: data_table_server },
  "date-range-picker-confirm": { component: date_range_picker_confirm },
  "date-range-picker-controlled": { component: date_range_picker_controlled },
  "date-range-picker-default": { component: date_range_picker_default },
  "date-range-picker-demo": { component: date_range_picker_demo },
  "date-range-picker-form": { component: date_range_picker_form },
  "date-range-picker-limits": { component: date_range_picker_limits },
  "date-range-picker-presets": { component: date_range_picker_presets },
  "date-range-picker-single-month": { component: date_range_picker_single_month },
  "filter-bar-demo": { component: filter_bar_demo },
  "filter-bar-searchable": { component: filter_bar_searchable },
  "filter-bar-number-range": { component: filter_bar_number_range },
  "filter-bar-date-range": { component: filter_bar_date_range },
  "filter-bar-text": { component: filter_bar_text },
  "filter-bar-apply": { component: filter_bar_apply },
  "filter-bar-async": { component: filter_bar_async },
  "filter-bar-custom": { component: filter_bar_custom },
  "filter-bar-controlled": { component: filter_bar_controlled },
  "filter-bar-data-table": { component: filter_bar_data_table },
  "file-upload-demo": { component: file_upload_demo },
  "file-upload-selected": { component: file_upload_selected },
  "file-upload-single": { component: file_upload_single },
  "file-upload-button-only": { component: file_upload_button_only },
  "file-upload-states": { component: file_upload_states },
  "file-upload-rejected": { component: file_upload_rejected },
  "file-upload-drag-over": { component: file_upload_drag_over },
  "file-upload-disabled": { component: file_upload_disabled },
  "file-upload-controlled": { component: file_upload_controlled },
  "file-upload-validation": { component: file_upload_validation },
  "file-upload-images": { component: file_upload_images },
  "file-upload-paste": { component: file_upload_paste },
  "file-upload-sources": { component: file_upload_sources },
  "change-review-demo": { component: change_review_demo },
  "change-review-decisions": { component: change_review_decisions },
  "change-review-audit": { component: change_review_audit },
  "change-review-nested": { component: change_review_nested },
  "change-review-empty": { component: change_review_empty },
  "paste-table-demo": { component: paste_table_demo },
  "paste-table-validation": { component: paste_table_validation },
  "paste-table-failure": { component: paste_table_failure },
  "csv-column-mapper-demo": { component: csv_column_mapper_demo },
  "csv-column-mapper-import-flow": { component: csv_column_mapper_import_flow },
  "query-builder-demo": { component: query_builder_demo },
  "query-builder-filter-bar": { component: query_builder_filter_bar },
  "saved-views-demo": { component: saved_views_demo },
  "saved-views-states": { component: saved_views_states },
  "conflict-resolver-demo": { component: conflict_resolver_demo },
  "conflict-resolver-groups": { component: conflict_resolver_groups },
  "audit-log-demo": { component: audit_log_demo },
  "audit-log-record": { component: audit_log_record },
  "hotkey-recorder-demo": { component: hotkey_recorder_demo },
  "hotkey-recorder-reserved": { component: hotkey_recorder_reserved },
  "permission-matrix-demo": { component: permission_matrix_demo },
  "permission-matrix-scopes": { component: permission_matrix_scopes },
  "schedule-builder-demo": { component: schedule_builder_demo },
  "schedule-builder-cron": { component: schedule_builder_cron },
  "schedule-builder-daylight": { component: schedule_builder_daylight },
  "secret-row-demo": { component: secret_row_demo },
  "secret-row-states": { component: secret_row_states },
  "undoable-action-demo": { component: undoable_action_demo },
  "undoable-action-failure": { component: undoable_action_failure },
  "onboarding-checklist-demo": { component: onboarding_checklist_demo },
  "onboarding-checklist-complete": { component: onboarding_checklist_complete },
  "async-action-demo": { component: async_action_demo },
  "async-action-failure": { component: async_action_failure },
  "async-action-cancel": { component: async_action_cancel },
  "async-action-hook": { component: async_action_hook },
  "overflow-toolbar-demo": { component: overflow_toolbar_demo },
  "overflow-toolbar-priorities": { component: overflow_toolbar_priorities },
  "overflow-toolbar-mixed": { component: overflow_toolbar_mixed },
  "quantity-field-demo": { component: quantity_field_demo },
  "quantity-field-storage": { component: quantity_field_storage },
  "quantity-field-rounding": { component: quantity_field_rounding },
  "quantity-field-form": { component: quantity_field_form },
  "dialog-close-confirmation": { component: dialog_close_confirmation },
  "dialog-demo": { component: dialog_demo },
  "dialog-from-menu": { component: dialog_from_menu },
  "dialog-form-submit": { component: dialog_form_submit },
  "dialog-nested": { component: dialog_nested },
  "empty-demo": { component: empty_demo },
  "field-complete-form": { component: field_complete_form },
  "field-demo": { component: field_demo },
  "field-error": { component: field_error },
  "field-select": { component: field_select },
  "field-validity": { component: field_validity },
  "fieldset-demo": { component: fieldset_demo },
  "form-demo": { component: form_demo },
  "form-zod": { component: form_zod },
  "frame-demo": { component: frame_demo },
  "gooey-toast-demo": { component: gooey_toast_demo },
  "gooey-toast-promise": { component: gooey_toast_promise },
  "gooey-toast-with-button": { component: gooey_toast_with_button },
  "group-demo": { component: group_demo },
  "group-with-input": { component: group_with_input },
  "input-demo": { component: input_demo },
  "input-file": { component: input_file },
  "input-long-text": { component: input_long_text },
  "input-rtl": { component: input_rtl },
  "input-sizes": { component: input_sizes },
  "input-states": { component: input_states },
  "input-with-button": { component: input_with_button },
  "input-with-label": { component: input_with_label },
  "input-group-search": { component: input_group_search },
  "input-group-textarea": { component: input_group_textarea },
  "input-group-url": { component: input_group_url },
  "kanban-list-kanban-demo": { component: kanban_list_kanban_demo },
  "kanban-list-list-demo": { component: kanban_list_list_demo },
  "menu-checkbox": { component: menu_checkbox },
  "menu-close-on-click": { component: menu_close_on_click },
  "menu-demo": { component: menu_demo },
  "menu-hover": { component: menu_hover },
  "menu-link": { component: menu_link },
  "menu-nested": { component: menu_nested },
  "menu-radio-group": { component: menu_radio_group },
  "menu-scrollable": { component: menu_scrollable },
  "meter-circular-sizes": { component: meter_circular_sizes },
  "meter-circular-statuses": { component: meter_circular_statuses },
  "meter-demo": { component: meter_demo },
  "meter-simple": { component: meter_simple },
  "meter-with-range": { component: meter_with_range },
  "number-field-demo": { component: number_field_demo },
  "number-field-form": { component: number_field_form },
  "number-field-with-formatted-value": {
    component: number_field_with_formatted_value,
  },
  "number-field-with-range": { component: number_field_with_range },
  "number-field-with-scrub": { component: number_field_with_scrub },
  "number-field-with-step": { component: number_field_with_step },
  "pagination-demo": { component: pagination_demo },
  "popover-demo": { component: popover_demo },
  "popover-with-close": { component: popover_with_close },
  "preview-card-demo": { component: preview_card_demo },
  "progress-demo": { component: progress_demo },
  "progress-with-formatted-value": { component: progress_with_formatted_value },
  "progress-with-label-value": { component: progress_with_label_value },
  "radio-group-card": { component: radio_group_card },
  "radio-group-demo": { component: radio_group_demo },
  "radio-group-disabled": { component: radio_group_disabled },
  "radio-group-error": { component: radio_group_error },
  "radio-group-form": { component: radio_group_form },
  "radio-group-with-description": { component: radio_group_with_description },
  "scroll-area-both": { component: scroll_area_both },
  "scroll-area-demo": { component: scroll_area_demo },
  "scroll-area-horizontal": { component: scroll_area_horizontal },
  "select-demo": { component: select_demo },
  "select-disabled": { component: select_disabled },
  "select-form": { component: select_form },
  "select-multiple": { component: select_multiple },
  "select-with-groups": { component: select_with_groups },
  "separator-demo": { component: separator_demo },
  "sheet-demo": { component: sheet_demo },
  "sheet-position": { component: sheet_position },
  "skeleton-demo": { component: skeleton_demo },
  "skeleton-only": { component: skeleton_only },
  "slider-demo": { component: slider_demo },
  "slider-disabled": { component: slider_disabled },
  "slider-form": { component: slider_form },
  "slider-range": { component: slider_range },
  "slider-vertical": { component: slider_vertical },
  "switch-card": { component: switch_card },
  "switch-demo": { component: switch_demo },
  "switch-disabled": { component: switch_disabled },
  "switch-form": { component: switch_form },
  "switch-pending": { component: switch_pending },
  "switch-with-description": { component: switch_with_description },
  "table-demo": { component: table_demo },
  "table-framed": { component: table_framed },
  "tabs-demo": { component: tabs_demo },
  "tabs-vertical": { component: tabs_vertical },
  "textarea-demo": { component: textarea_demo },
  "textarea-disabled": { component: textarea_disabled },
  "textarea-form": { component: textarea_form },
  "toast-demo": { component: toast_demo },
  "toast-heights": { component: toast_heights },
  "toast-loading": { component: toast_loading },
  "toast-promise": { component: toast_promise },
  "toast-with-action": { component: toast_with_action },
  "toast-with-status": { component: toast_with_status },
  "toggle-demo": { component: toggle_demo },
  "toggle-disabled": { component: toggle_disabled },
  "toggle-group-multiple": { component: toggle_group_multiple },
  "toggle-group-with-disabled-item": {
    component: toggle_group_with_disabled_item,
  },
  "toggle-icon-group": { component: toggle_icon_group },
  "toolbar-demo": { component: toolbar_demo },
  "tooltip-demo": { component: tooltip_demo },
  "tooltip-grouped": { component: tooltip_grouped },
  "menubar-demo": { component: menubar_demo },
  "menubar-vertical": { component: menubar_vertical },
  "navigation-menu-active-link": { component: navigation_menu_active_link },
  "navigation-menu-demo": { component: navigation_menu_demo },
  "navigation-menu-featured": { component: navigation_menu_featured },
  "aspect-ratio-demo": { component: aspect_ratio_demo },
  "aspect-ratio-gallery": { component: aspect_ratio_gallery },
  "aspect-ratio-ratios": { component: aspect_ratio_ratios },
  "calendar-demo": { component: calendar_demo },
  "calendar-disabled-dates": { component: calendar_disabled_dates },
  "calendar-dropdown": { component: calendar_dropdown },
  "calendar-range": { component: calendar_range },
  "native-select-demo": { component: native_select_demo },
  "native-select-field": { component: native_select_field },
  "native-select-groups": { component: native_select_groups },
  "native-select-sizes": { component: native_select_sizes },
  "drawer-action-sheet": { component: drawer_action_sheet },
  "drawer-demo": { component: drawer_demo },
  "drawer-side": { component: drawer_side },
  "drawer-snap-points": { component: drawer_snap_points },
  "otp-field-alphanumeric": { component: otp_field_alphanumeric },
  "otp-field-demo": { component: otp_field_demo },
  "otp-field-grouped": { component: otp_field_grouped },
  "otp-field-invalid": { component: otp_field_invalid },
  "spinner-button": { component: spinner_button },
  "spinner-card": { component: spinner_card },
  "spinner-demo": { component: spinner_demo },
  "spinner-sizes": { component: spinner_sizes },
  "carousel-demo": { component: carousel_demo },
  "carousel-dots": { component: carousel_dots },
  "carousel-multiple": { component: carousel_multiple },
  "carousel-vertical": { component: carousel_vertical },
  "resizable-collapsible": { component: resizable_collapsible },
  "resizable-demo": { component: resizable_demo },
  "resizable-vertical": { component: resizable_vertical },
  "resizable-with-handle": { component: resizable_with_handle },
};
