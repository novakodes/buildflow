<?php
/**
 * Plugin Name: Buildflow
 * Description: Resizable sidebars and keyboard shortcuts for the Builderius visual builder.
 * Version:     1.0.0
 * Author:      novakodes
 * License:     GPL-2.0-or-later
 * Requires at least: 5.6
 * Requires PHP: 7.4
 */

defined('ABSPATH') || exit;

// Output placeholder interceptor early in head
add_action('wp_head', static function () {
    if (!isset($_GET['builderius'])) return;
    if (!current_user_can('builderius-development')) return;

    $base = plugin_dir_url(__FILE__) . 'assets/';
    $image_placeholder_url = $base . 'images/placeholder.svg';
    ?>
    <script>
    (function() {
        var imgPlaceholder = <?php echo json_encode($image_placeholder_url); ?>;

        Object.defineProperty(window, 'builderiusBackend', {
            configurable: true,
            set: function(val) {
                delete window.builderiusBackend;
                window.builderiusBackend = val;
                if (val && val.modules) {
                    // Image placeholder
                    if (val.modules.composite && val.modules.composite.ImageComposite) {
                        var imgModule = val.modules.composite.ImageComposite;
                        if (imgModule.config && imgModule.config.modules) {
                            for (var id in imgModule.config.modules) {
                                var mod = imgModule.config.modules[id];
                                if (mod.name === 'HtmlElement' && mod.label === 'img') {
                                    if (!mod.settings) mod.settings = [];
                                    mod.settings.push({name: 'htmlAttribute', value: [{name: 'src', value: imgPlaceholder}]});
                                    break;
                                }
                            }
                        }
                    }

                }
            }
        });
    })();
    </script>
    <?php
}, 1);

add_action('wp_enqueue_scripts', static function () {
    if (!isset($_GET['builderius'])) {
        return;
    }
    if (!current_user_can('builderius-development')) {
        return;
    }

    $base = plugin_dir_url(__FILE__) . 'assets/';
    $ver  = '1.0.0';

    wp_enqueue_style(
        'buildflow-resizable-sidebars',
        $base . 'css/resizable-sidebars.css',
        ['builderius-builder'],
        $ver
    );

    wp_enqueue_style(
        'buildflow-visual-tweaks',
        $base . 'css/visual-tweaks.css',
        ['builderius-builder'],
        $ver
    );

    wp_enqueue_script(
        'buildflow-resizable-sidebars',
        $base . 'js/resizable-sidebars.js',
        ['builderius-builder'],
        $ver,
        true
    );

    wp_enqueue_script(
        'buildflow-keyboard-shortcuts',
        $base . 'js/keyboard-shortcuts.js',
        ['builderius-builder'],
        $ver,
        true
    );

    $image_placeholder_url = $base . 'images/placeholder.svg';

    wp_enqueue_script(
        'buildflow-image-placeholder',
        $base . 'js/image-placeholder.js',
        ['builderius-builder'],
        $ver,
        true
    );

    wp_localize_script(
        'buildflow-image-placeholder',
        'buildflow',
        [
            'imagePlaceholder' => $image_placeholder_url,
        ]
    );
}, 25);
