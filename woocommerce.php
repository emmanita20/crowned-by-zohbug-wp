<?php
/**
 * WooCommerce page wrapper (shop, product, cart, checkout, account).
 *
 * Provides the theme chrome (header/footer, <main>, container, breadcrumb)
 * around WooCommerce's content. The product loop card is overridden in
 * woocommerce/content-product.php; visual overrides live in
 * assets/css/woocommerce.css.
 *
 * @package Crowned_by_Zohbug
 */

get_header();
?>

<main id="main" class="site-main woocommerce-main">
	<section class="section section--tight">
		<div class="container">

			<?php if ( apply_filters( 'cbz_show_woo_breadcrumb', ! is_product() ) ) : ?>
				<nav class="breadcrumbs" aria-label="<?php esc_attr_e( 'Breadcrumb', 'crowned-by-zohbug-wp' ); ?>">
					<ol>
						<li><a href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php esc_html_e( 'Home', 'crowned-by-zohbug-wp' ); ?></a></li>
						<li aria-current="page">
							<?php
							if ( function_exists( 'woocommerce_page_title' ) ) {
								woocommerce_page_title();
							}
							?>
						</li>
					</ol>
				</nav>
			<?php endif; ?>

			<?php
			if ( function_exists( 'woocommerce_content' ) ) {
				woocommerce_content();
			} else {
				while ( have_posts() ) {
					the_post();
					the_content();
				}
			}
			?>

		</div>
	</section>
</main>

<?php
get_footer();
