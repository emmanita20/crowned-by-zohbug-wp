<?php
/**
 * WooCommerce product-loop item — themed card.
 *
 * Template override: woocommerce/content-product.php
 *
 * @package Crowned_by_Zohbug
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

global $product;

// $product may be unset during some hooks; fall back to the post ID.
$product_id = $product ? $product->get_id() : get_the_ID();

if ( function_exists( 'cbz_render_product_card' ) && $product_id ) {
	cbz_render_product_card( $product_id );
	return;
}

// Minimal fallback if the helper is unavailable.
if ( $product ) :
	?>
	<li <?php wc_product_class( 'product-card', $product ); ?>>
		<a class="product-card__media" href="<?php the_permalink(); ?>">
			<?php echo $product->get_image( 'cbz-card' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
		</a>
		<div class="product-card__body">
			<h3 class="product-card__title"><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h3>
			<div class="product-card__price"><?php echo $product->get_price_html(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></div>
			<a class="btn btn--gold btn--sm product-card__cta" href="<?php the_permalink(); ?>"><?php esc_html_e( 'View', 'crowned-by-zohbug-wp' ); ?></a>
		</div>
	</li>
	<?php
endif;
