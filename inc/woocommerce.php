<?php
/**
 * WooCommerce integration — wrappers, loop grid tweaks, cart fragments and
 * general theme tweaks so the shop matches the design system. The product
 * loop card itself lives in the template override
 * `woocommerce/content-product.php`; this file only adjusts chrome, columns
 * and fragments.
 *
 * @package Crowned_by_Zohbug
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Bail gracefully if WooCommerce is not active — none of the hooks below are
 * safe to register without wc_*() functions available.
 */
if ( ! function_exists( 'WC' ) ) {
	return;
}

/**
 * Open the themed shop wrapper.
 */
function cbz_woocommerce_wrapper_start() {
	?>
	<main id="main" class="site-main">
		<section class="section section--tight">
			<div class="container">
				<?php if ( apply_filters( 'cbz_show_breadcrumb', ! is_product() ) ) : ?>
					<nav class="breadcrumbs" aria-label="<?php esc_attr_e( 'Breadcrumb', 'crowned-by-zohbug' ); ?>">
						<ol>
							<li><a href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php esc_html_e( 'Home', 'crowned-by-zohbug' ); ?></a></li>
							<li aria-current="page"><?php woocommerce_page_title(); ?></li>
						</ol>
					</nav>
				<?php endif; ?>
	<?php
}
add_action( 'woocommerce_before_main_content', 'cbz_woocommerce_wrapper_start', 5 );

/**
 * Close the themed shop wrapper.
 */
function cbz_woocommerce_wrapper_end() {
	?>
			</div><!-- .container -->
		</section>
	</main>
	<?php
}
add_action( 'woocommerce_after_main_content', 'cbz_woocommerce_wrapper_end', 50 );

/*
 * Replace WooCommerce's default wrapper output (which prints .woocommerce
 * divs) and default breadcrumbs — the theme renders its own.
 */
remove_action( 'woocommerce_before_main_content', 'woocommerce_output_content_wrapper', 10 );
remove_action( 'woocommerce_after_main_content', 'woocommerce_output_content_wrapper_end', 10 );
remove_action( 'woocommerce_before_main_content', 'woocommerce_breadcrumb', 20 );

/**
 * Grid: columns + products per page.
 */
add_filter( 'loop_shop_columns', fn() => 4 );

add_filter(
	'loop_shop_per_page',
	function () {
		return 12;
	}
);

/**
 * Keep the loop grid class on the <ul> the Woo template prints.
 */
add_filter(
	'woocommerce_product_loop_start',
	function ( $html ) {
		return preg_replace(
			'/class="([^"]*)products([^"]*)"/',
			'class="$1products product-grid columns-4$2"',
			$html
		);
	}
);

/**
 * Live cart fragment: keep the header bag bubble count in sync.
 *
 * @param array $fragments Existing fragments.
 * @return array
 */
function cbz_cart_count_fragment( $fragments ) {
	$count = WC()->cart ? WC()->cart->get_cart_contents_count() : 0;
	ob_start();
	?>
	<span class="count-bubble" data-cart-count data-count="<?php echo esc_attr( $count ); ?>"><?php echo esc_html( $count ); ?></span>
	<?php
	$fragments['span[data-cart-count]'] = ob_get_clean();
	return $fragments;
}
add_filter( 'woocommerce_add_to_cart_fragments', 'cbz_cart_count_fragment' );

/**
 * Related products heading copy.
 */
add_filter(
	'woocommerce_product_related_products_heading',
	function () {
		return __( 'You May Also Love', 'crowned-by-zohbug' );
	}
);
