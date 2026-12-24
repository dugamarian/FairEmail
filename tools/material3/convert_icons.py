#!/usr/bin/env python3
"""
Convert Material Symbols (rounded, weight 500) to vector drawables

The names of the existing drawables are being kept, so that no code or layouts need to be changed.

    npm pack @material-symbols/svg-500 && tar xzf material-symbols-svg-500-*.tgz
    tools/material3/convert_icons.py package/rounded app/src/main/res/drawable

https://fonts.google.com/icons (Apache License 2.0)
"""

import os
import re
import sys

# Names which are different, or which need the filled variant
NAMES = {
    'baseline_campaign_white_24': 'campaign-fill',
    'baseline_expand_hor_less_24': 'keyboard_double_arrow_left',
    'baseline_expand_hor_more_24': 'keyboard_double_arrow_right',
    'baseline_mail_24': 'mail-fill',
    'baseline_mail_more_24': 'stacked_email-fill',
    'baseline_mail_outline_24': 'mail',
    'baseline_star_24': 'star-fill',
    'baseline_wb_incandescent_24': 'wb_incandescent-fill',
    'ic_checked': 'check_box-fill',
    'ic_indeterminate': 'indeterminate_check_box-fill',
    'ic_unchecked': 'check_box_outline_blank',
    'two_tone_filter_alt_12': 'filter_alt-fill',
    'twotone_audiotrack_24': 'music_note',
    'twotone_auto_awesome_24': 'star_shine',
    'twotone_auto_fix_high_24': 'wand_stars',
    'twotone_business_24': 'apartment',
    'twotone_cloud_queue_24': 'cloud',
    'twotone_data_saver_off_24': 'data_saver_on',
    'twotone_directions_car_filled_24': 'directions_car',
    'twotone_expand_less_24': 'keyboard_arrow_up',
    'twotone_expand_more_24': 'keyboard_arrow_down',
    'twotone_file_upload_24': 'upload',
    'twotone_folder_done_24': 'folder_check',
    'twotone_folders_24': 'folder_copy',
    'twotone_forwarded_24': 'forward',
    'twotone_get_app_24': 'download',
    'twotone_gpp_good_24': 'verified_user',
    'twotone_gpp_question_24': 'shield_question',
    'twotone_help_outline_24': 'help',
    'twotone_image_not_supported_24': 'hide_image',
    'twotone_insert_link_45_24': 'link',
    'twotone_launch_24': 'open_in_new',
    'twotone_mail_24': 'mail-fill',
    'twotone_mail_outline_24': 'mail',
    'twotone_message_24': 'chat',
    'twotone_monetization_on_24': 'paid',
    'twotone_ondemand_video_24': 'smart_display',
    'twotone_people_24': 'group',
    'twotone_people_outline_24': 'group',
    'twotone_person_24': 'person-fill',
    'twotone_play_arrow_24': 'play_arrow-fill',
    'twotone_play_arrow_48': 'play_arrow-fill',
    'twotone_play_arrow_back_24': 'play_arrow-fill',
    'twotone_push_pin_24': 'keep',
    'twotone_push_pin_90_24': 'keep',
    'twotone_question_answer_24': 'forum',
    'twotone_remove_circle_outline_24': 'do_not_disturb_on',
    'twotone_reply_24_options': 'reply',
    'twotone_report_problem_24': 'warning',
    'twotone_save_alt_24': 'download',
    'twotone_send_24_80': 'send',
    'twotone_smart_button_24': 'buttons_alt',
    'twotone_star_24': 'star-fill',
    'twotone_star_border_24': 'star',
    'twotone_stop_24': 'stop-fill',
    'twotone_stop_48': 'stop-fill',
    'twotone_text_format_24_options': 'text_format',
    'twotone_textsms_24': 'sms',
}

# Transformations of the icon itself
GROUPS = {
    'twotone_insert_link_45_24': 'android:pivotX="12" android:pivotY="12" android:rotation="-45"',
    'twotone_play_arrow_back_24': 'android:pivotX="12" android:scaleX="-1"',
    'twotone_push_pin_90_24': 'android:pivotX="12" android:pivotY="12" android:rotation="90"',
    'twotone_reply_24_options': 'android:translateY="-5"',
    'twotone_send_24_80': 'android:pivotX="12" android:pivotY="12" android:scaleX="0.8" android:scaleY="0.8"',
}

# Number of last top level elements of the existing drawable to keep
KEEP = {
    'twotone_reply_24_options': 1,
    'twotone_text_format_24_options': 1,
}

# Existing drawables without an equivalent
SKIP = {
    'baseline_mail_outline_widget_24',
    'baseline_mail_widget_24',
    'twotone_vpn_key_24_b',
    'twotone_vpn_key_24_p',
    'twotone_vpn_key_24_s',
}


def indent(text, spaces):
    return ''.join(' ' * spaces + line + '\n' for line in text.splitlines())


def element(name, attributes, body=None):
    parts = re.findall(r'[\w:]+="[^"]*"', attributes)
    head = '<' + name + ''.join('\n    ' + p for p in parts)
    if body is None:
        return head + ' />'
    return head + '>\n' + indent(body, 4) + '</' + name + '>'


def main(symbols, drawables):
    for file in sorted(os.listdir(drawables)):
        name = file[:-4]
        match = re.match(r'(?:twotone|two_tone|baseline|outline)_(.+?)_(?:12|24|48)(?:_\w+)?$', name)
        symbol = NAMES.get(name, match.group(1) if match else None)
        if not file.endswith('.xml') or not symbol or name in SKIP:
            continue

        svg = os.path.join(symbols, symbol + '.svg')
        if not os.path.exists(svg):
            print('No symbol for', name)
            continue

        with open(svg) as f:
            data = ' '.join(re.findall(r' d="([^"]+)"', f.read()))
        path = os.path.join(drawables, file)
        with open(path) as f:
            old = f.read()

        header = dict(re.findall(r'([\w:]+)="([^"]*)"', re.search(r'<vector(.*?)>', old, re.S).group(1)))
        attributes = ['xmlns:android="http://schemas.android.com/apk/res/android"']
        for key in ('width', 'height', 'autoMirrored', 'tint'):
            if 'android:' + key in header:
                attributes.append('android:%s="%s"' % (key, header['android:' + key]))
        attributes += ['android:viewportWidth="24"', 'android:viewportHeight="24"']

        # The view box of the symbols is 0 -960 960 960
        body = element(
            'group',
            'android:scaleX="0.025" android:scaleY="0.025" android:translateY="24"',
            element('path', 'android:fillColor="@android:color/white" android:pathData="%s"' % data))
        if name in GROUPS:
            body = element('group', GROUPS[name], body)
        if name in KEEP:
            groups = re.findall(r'^    <group.*?^    </group>', old, re.S | re.M)
            for group in groups[-KEEP[name]:]:
                body += '\n' + '\n'.join(line[4:] for line in group.splitlines())

        with open(path, 'w') as f:
            f.write(element('vector', ' '.join(attributes), body) + '\n')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
