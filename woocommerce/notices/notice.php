<?php
/**
 * WooCommerce notices — branded.
 *
 * Template override: woocommerce/notices/notice.php
 *
 * Renders all queued WooCommerce notices (success / info / error) with the
 * Crowned design-system component while keeping WooCommerce's default inner
 * class names (.woocommerce-message/.woocommerce-info/.woocommerce-error and
 * .woocommerce-NoticeGroup-*) so core dismiss/print JS keeps functioning.
 *
 * @package Crowned_by_Zohbug
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$all_notices = WC()->session ? WC()->session->get( 'wc_notices', array() ) : array();

$map = array(
	'success' => array(
		'icon'  => '✓',
		'class' => 'message',
	),
	'info'    => array(
		'icon'  => 'i',
		'class' => 'info',
	),
	'error'   => array(
		'icon'  => '!',
		'class' => 'error',
	),
);

$notices_to_print = array();

foreach ( $map as $type => $cfg ) {
	if ( empty( $all_notices[ $type ] ) ) {
		continue;
	}
	$notices_to_print[ $type ] = $all_notices[ $type ];
}

if ( empty( $notices_to_print ) ) {
	return;
}

echo '<div class="cbz-wc-notices" role="alert">';

foreach ( $notices_to_print as $type => $notices ) :
	$cfg = $map[ $type ];
	?>
	<div class="cbz-wc-notice cbz-wc-notice--<?php echo esc_attr( $type ); ?> woocommerce-NoticeGroup woocommerce-NoticeGroup--<?php echo esc_attr( $cfg['class'] ); ?>">
		<span class="cbz-wc-notice__icon" aria-hidden="true"><?php echo esc_html( $cfg['icon'] ); ?></span>
		<ul class="cbz-wc-notice__text woocommerce-<?php echo esc_attr( $cfg['class'] ); ?>" role="list">
			<?php foreach ( $notices as $notice ) : ?>
				<li<?php echo function_exists( 'wc_get_notice_data_attr' ) ? wc_get_notice_data_attr( $notice ) : ''; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>>
					<?php echo function_exists( 'wc_kses_notice' ) ? wc_kses_notice( $notice['notice'] ) : wp_kses_post( $notice['notice'] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
				</li>
			<?php endforeach; ?>
		</ul>
		<button type="button" class="cbz-wc-notice__close" aria-label="<?php esc_attr_e( 'Dismiss', 'crowned-by-zohbug-wp' ); ?>">&times;</button>
	</div>
	<?php
endforeach;

echo '</div>';
