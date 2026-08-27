<?php
/**
 * Theme helper functions — icons, product cards, breadcrumbs, announcement bar,
 * section headings, and body-class helpers.
 *
 * @package Crowned_by_Zohbug
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/** Small inline SVG icon set (trusted, app-owned constants). */
function cbz_icon( $name, $size = 24 ) {
	$paths = array(
		'crown'      => '<path d="M3 17.5h18M4 17.5 3 8l5 3.5L12 4l4 7.5L21 8l-1 9.5"/>',
		'close'      => '<path d="M6 6l12 12M18 6 6 18"/>',
		'menu'       => '<path d="M4 7h16M4 12h16M4 17h10"/>',
		'eye'        => '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
		'lock'       => '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5"/>',
		'instagram'  => '<rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><circle cx="12" cy="12" r="4"/><path d="M17.2 6.8h.01"/>',
		'tiktok'     => '<path d="M15 3c.4 2.6 1.9 4.2 4.5 4.5v3c-1.7 0-3.2-.5-4.5-1.4v6.2A5.8 5.8 0 1 1 9.2 9.5c.3 0 .7 0 1 .1v3.1a2.8 2.8 0 1 0 1.9 2.6V3H15z"/>',
		'facebook'   => '<path d="M13.5 21v-7h2.6l.5-3h-3.1V9.2c0-.9.3-1.6 1.7-1.6h1.5V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H8v3h2.3v7h3.2z"/>',
		'mail'       => '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
		'phone'      => '<path d="M6 3h3l2 5-2.5 1.5a12 12 0 0 0 5 5L15 12l5 2v3a2 2 0 0 1-2.2 2A16.8 16.8 0 0 1 4 5.2 2 2 0 0 1 6 3z"/>',
		'shield'     => '<path d="M12 3 5 5.5v6c0 4.5 3 7.6 7 9.5 4-1.9 7-5 7-9.5v-6L12 3z"/><path d="m9 11.5 2.3 2.3L15.5 9"/>',
		'scissors'   => '<circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><path d="M8.2 7.8 20 19M8.2 16.2 20 5"/>',
		'sparkle'    => '<path d="M12 3c.6 4.5 2.5 6.4 7 7-4.5.6-6.4 2.5-7 7-.6-4.5-2.5-6.4-7-7 4.5-.6 6.4-2.5 7-7z"/>',
		'plus'       => '<path d="M12 5v14M5 12h14"/>',
		'minus'      => '<path d="M5 12h14"/>',
		'trash'      => '<path d="M4 7h16M9 7V4h6v3m-9 0 1 14h10l1-14"/><path d="M10 11v6M14 11v6"/>',
		'edit'       => '<path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17l-1 3z"/><path d="m13.5 6.5 3 3"/>',
		'refresh'    => '<path d="M20 7a9 9 0 1 0 1 6"/><path d="M20 3v4h-4"/>',
		'heart-fill' => '<path d="M12 20.5C7 16.5 3 13 3 8.9 3 6.2 5.1 4 7.8 4c1.7 0 3.2.8 4.2 2.2C13 4.8 14.5 4 16.2 4 18.9 4 21 6.2 21 8.9c0 4.1-4 7.6-9 11.6z"/>',
		'bag'        => '<path d="M5 8h14l-1 13H6L5 8z"/><path d="M8.5 10V6.5a3.5 3.5 0 0 1 7 0V10"/>',
		'heart'      => '<path d="M12 20.5C7 16.5 3 13 3 8.9 3 6.2 5.1 4 7.8 4c1.7 0 3.2.8 4.2 2.2C13 4.8 14.5 4 16.2 4 18.9 4 21 6.2 21 8.9c0 4.1-4 7.6-9 11.6z"/>',
		'user'       => '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.4-3.6 4.4-5.5 8-5.5s6.6 1.9 8 5.5"/>',
		'search'     => '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/>',
		'star'       => '<path d="m12 3 2.7 5.7 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3 1.2-6.2L3 9.5l6.3-.8L12 3z"/>',
		'chev-right' => '<path d="m9 5 7 7-7 7"/>',
		'chev-left'  => '<path d="m15 5-7 7 7 7"/>',
		'arrow'      => '<path d="M4 12h16m-6-6 6 6-6 6"/>',
		'check'      => '<path d="m4.5 12.5 5 5 10-11"/>',
		'chat'       => '<path d="M21 12a8.5 8.5 0 0 1-12.4 7.5L3 21l1.6-5.2A8.5 8.5 0 1 1 21 12z"/>',
		'truck'      => '<path d="M2.5 6h12v11h-12zM14.5 10h4l3 3v4h-7"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/>',
		'gem'        => '<path d="M7 3h10l4 6-9 12L3 9l4-6z"/><path d="M3 9h18M9.5 3 8 9l4 12M14.5 3 16 9l-4 12"/>',
		'quote'      => '<path d="M10 8c-3 1-5 3.4-5 7v1h4v-4H7c0-2 1.2-3.4 3-4V8zm8 0c-3 1-5 3.4-5 7v1h4v-4h-2c0-2 1.2-3.4 3-4V8z"/>',
	);
	$path = isset( $paths[ $name ] ) ? $paths[ $name ] : $paths['crown'];
	return sprintf(
		'<svg viewBox="0 0 24 24" width="%1$d" height="%1$d" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">%2$s</svg>',
		(int) $size,
		$path
	);
}

/**
 * Render the announcement bar (reads from the Companion plugin's options or
 * falls back to defaults). Dismissal is handled in theme.js via a cookie.
 */
function cbz_render_announcement() {
	if ( is_admin() ) {
		return;
	}
	$lead      = get_option( 'cbz_announcement_lead', __( 'Free shipping on selected orders', 'crowned-by-zohbug-wp' ) );
	$label     = get_option( 'cbz_announcement_label', __( 'Shop the Crown Collection', 'crowned-by-zohbug-wp' ) );
	$shop_url  = function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/shop/' );

	if ( ! $lead ) {
		return;
	}
	?>
	<div class="announcement" role="region" aria-label="<?php esc_attr_e( 'Store announcement', 'crowned-by-zohbug-wp' ); ?>" data-announcement>
		<p>
			<?php echo esc_html( strtoupper( $lead ) ); ?>
			<?php if ( $label ) : ?>
				<a href="<?php echo esc_url( $shop_url ); ?>"><?php echo esc_html( strtoupper( $label ) ); ?></a>
			<?php endif; ?>
		</p>
		<button class="announcement__close" type="button" data-announcement-close aria-label="<?php esc_attr_e( 'Dismiss announcement', 'crowned-by-zohbug-wp' ); ?>">
			<?php echo cbz_icon( 'close', 18 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
		</button>
	</div>
	<?php
}
add_action( 'cbz_announcement', 'cbz_render_announcement' );

/**
 * Product card markup for WooCommerce loop overrides.
 *
 * @param int|WP_Post $product_id Product ID.
 */
function cbz_render_product_card( $product_id ) {
	$product = wc_get_product( $product_id );
	if ( ! $product ) {
		return;
	}
	$link    = get_permalink( $product_id );
	$title   = get_the_title( $product_id );
	$on_sale = $product->is_on_sale();
	$rating  = $product->get_average_rating();

	// Use the product photo when set, otherwise a branded fallback so cards
	// never show a broken/placeholder grey square.
	if ( has_post_thumbnail( $product_id ) ) {
		$image = $product->get_image( 'cbz-card', array( 'loading' => 'lazy' ) );
	} else {
		$fallback = get_post_meta( $product_id, 'cbz_demo_image', true );
		if ( ! $fallback ) {
			$fallback = cbz_asset( 'assets/images/products/product-sovereign.jpg' );
		}
		$image = sprintf(
			'<img src="%1$s" alt="%2$s" loading="lazy">',
			esc_url( $fallback ),
			esc_attr( $title )
		);
	}
	?>
	<li <?php wc_product_class( 'product-card', $product ); ?>>
		<a class="product-card__media" href="<?php echo esc_url( $link ); ?>">
			<?php echo $image; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			<?php if ( $on_sale ) : ?>
				<span class="product-card__badge badge"><?php esc_html_e( 'Sale', 'crowned-by-zohbug-wp' ); ?></span>
			<?php endif; ?>
			<?php if ( $product->is_in_stock() && $product->is_purchasable() ) : ?>
				<span class="product-card__quick">
					<?php
					echo '<span class="btn btn--gold btn--sm">' . esc_html__( 'View', 'crowned-by-zohbug-wp' ) . '</span>';
					?>
				</span>
			<?php endif; ?>
		</a>
		<div class="product-card__body">
			<?php if ( $rating ) : ?>
				<div class="product-card__rating"><?php echo cbz_icon( 'star', 14 ); // phpcs:ignore ?> <span><?php echo esc_html( number_format_i18n( $rating, 1 ) ); ?></span></div>
			<?php endif; ?>
			<h3 class="product-card__title"><a href="<?php echo esc_url( $link ); ?>"><?php echo esc_html( $title ); ?></a></h3>
			<div class="product-card__price"><?php echo $price; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></div>
			<a class="btn btn--gold btn--sm product-card__cta" href="<?php echo esc_url( $link ); ?>"><?php esc_html_e( 'View', 'crowned-by-zohbug-wp' ); ?></a>
		</div>
	</li>
	<?php
}

/**
 * Breadcrumb with a home link, used on archives and single content.
 */
function cbz_breadcrumb() {
	if ( is_front_page() ) {
		return;
	}
	echo '<nav class="breadcrumb" aria-label="' . esc_attr__( 'Breadcrumb', 'crowned-by-zohbug-wp' ) . '"><ol role="list"><li><a href="' . esc_url( home_url( '/' ) ) . '">' . esc_html__( 'Home', 'crowned-by-zohbug-wp' ) . '</a></li>';
	if ( function_exists( 'is_woocommerce' ) && ( is_woocommerce() || is_cart() || is_checkout() || is_account_page() ) ) {
		echo '<li>' . esc_html( woocommerce_page_title( false ) ) . '</li>';
	} elseif ( is_page() ) {
		echo '<li>' . esc_html( get_the_title() ) . '</li>';
	} elseif ( is_singular() ) {
		echo '<li>' . esc_html( get_the_title() ) . '</li>';
	} elseif ( is_archive() ) {
		echo '<li>' . esc_html( get_the_archive_title() ) . '</li>';
	} else {
		echo '<li>' . esc_html__( 'Blog', 'crowned-by-zohbug-wp' ) . '</li>';
	}
	echo '</ol></nav>';
}

/**
 * Build a reusable section heading block.
 *
 * @param string $eyebrow Small uppercase label.
 * @param string $title   Title (may contain <em>).
 * @param string $lede    Supporting paragraph.
 */
function cbz_section_head( $eyebrow = '', $title = '', $lede = '' ) {
	$wrap_class = $title ? 'section-head' : 'section-head is-empty';
	echo '<div class="' . esc_attr( $wrap_class ) . '">';
	if ( $eyebrow ) {
		echo '<p class="eyebrow centered">' . wp_kses_post( $eyebrow ) . '</p>';
	}
	if ( $title ) {
		echo '<h2>' . wp_kses_post( $title ) . '</h2>';
	}
	if ( $lede ) {
		echo '<p class="lede">' . wp_kses_post( $lede ) . '</p>';
	}
	echo '</div>';
}

/**
 * Body class helpers so CSS can target context.
 *
 * @param array $classes Existing classes.
 * @return array
 */
function cbz_body_classes( $classes ) {
	if ( function_exists( 'is_woocommerce' ) && is_woocommerce() ) {
		$classes[] = 'cbz-shop';
	}
	if ( is_front_page() ) {
		$classes[] = 'cbz-home';
	}
	return $classes;
}
add_filter( 'body_class', 'cbz_body_classes' );

/**
 * Expose the announcement/chat options to the front end for the companion JS.
 */
function cbz_add_theme_options() {
	$options = array(
		'whatsapp' => get_option( 'cbz_whatsapp', '' ),
		'chat'     => get_option( 'cbz_chat_enabled', '1' ),
	);
	wp_localize_script( 'cbz-theme', 'CBZ_OPTIONS', $options );
}
add_action( 'wp_enqueue_scripts', 'cbz_add_theme_options', 21 );
