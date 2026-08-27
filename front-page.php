<?php
/**
 * Front page template — hero, value pillars, featured products, brand split,
 * lookbook call-out, reviews band and final CTA.
 *
 * @package Crowned_by_Zohbug
 */

get_header();

// If the front page has been built with Elementor (e.g. by importing an
// Elementor kit or designing in the editor), render that content full-width
// via the_content() — Elementor hooks into it. Otherwise fall back to the
// theme's hard-coded static homepage below.
if ( have_posts() && cbz_is_built_with_elementor( get_option( 'page_on_front' ) ) ) :
	while ( have_posts() ) :
		the_post();
		?>
<main id="main" class="site-main site-main--elementor">
	<?php the_content(); ?>
</main>
		<?php
	endwhile;
	get_footer();
	return;
endif;
?>

<main id="main" class="site-main">

	<!-- Hero -->
	<section class="hero">
		<div class="hero__media">
			<img src="<?php echo esc_url( cbz_asset( 'assets/images/editorial/hero.jpg' ) ); ?>"
				alt="<?php esc_attr_e( 'A queen wearing a luxurious body wave wig from Crowned by Zohbug', 'crowned-by-zohbug-wp' ); ?>"
				fetchpriority="high" width="1600" height="1000">
		</div>
		<div class="hero__inner container">
			<p class="eyebrow"><?php esc_html_e( 'Hand-finished in Lagos · Worn worldwide', 'crowned-by-zohbug-wp' ); ?></p>
			<h1 class="hero__title"><?php echo wp_kses_post( __( 'Every Queen<br>Deserves a <em>Crown</em>', 'crowned-by-zohbug-wp' ) ); ?></h1>
			<p class="hero__sub"><?php esc_html_e( 'Premium virgin human hair wigs — HD lace frontals, closures and glueless units crafted to melt invisibly and last for years.', 'crowned-by-zohbug-wp' ); ?></p>
			<div class="hero__actions">
				<a class="btn btn--gold btn--lg" href="<?php echo esc_url( function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/shop/' ) ); ?>"><?php esc_html_e( 'Shop the Collection', 'crowned-by-zohbug-wp' ); ?></a>
				<a class="btn btn--light btn--lg" href="<?php echo esc_url( home_url( '/custom-orders/' ) ); ?>"><?php esc_html_e( 'Design a Custom Crown', 'crowned-by-zohbug-wp' ); ?></a>
			</div>
			<div class="hero__usp">
				<span><?php echo cbz_icon( 'check', 13 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><?php esc_html_e( '100% virgin hair', 'crowned-by-zohbug-wp' ); ?></span>
				<span><?php echo cbz_icon( 'check', 13 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><?php esc_html_e( 'HD invisible lace', 'crowned-by-zohbug-wp' ); ?></span>
				<span><?php echo cbz_icon( 'check', 13 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><?php esc_html_e( '24-hour dispatch', 'crowned-by-zohbug-wp' ); ?></span>
			</div>
		</div>
	</section>

	<!-- Value pillars -->
	<section class="section section--tight">
		<div class="container">
			<div class="value-grid">
				<?php
				$pillars = array(
					array( 'shield', __( 'Authentic Virgin Hair', 'crowned-by-zohbug-wp' ), __( 'Double-drawn, cuticle-aligned human hair with zero synthetic blends — full from root to tip.', 'crowned-by-zohbug-wp' ) ),
					array( 'gem', __( 'Invisible HD Lace', 'crowned-by-zohbug-wp' ), __( 'Pre-plucked hairlines with bleached knots that melt into every skin tone — undetectable, always.', 'crowned-by-zohbug-wp' ) ),
					array( 'truck', __( 'Fast, Insured Delivery', 'crowned-by-zohbug-wp' ), __( 'Same/next-day dispatch in Lagos, 2–5 days nationwide and DHL worldwide, fully trackable.', 'crowned-by-zohbug-wp' ) ),
				);
				foreach ( $pillars as $pillar ) :
					list( $icon, $title, $text ) = $pillar;
					?>
					<article class="value-card reveal">
						<span class="value-card__icon" aria-hidden="true"><?php echo cbz_icon( $icon, 26 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span>
						<h3><?php echo esc_html( $title ); ?></h3>
						<p><?php echo esc_html( $text ); ?></p>
					</article>
				<?php endforeach; ?>
			</div>
		</div>
	</section>

	<!-- Featured products -->
	<section class="section">
		<div class="container">
			<?php
			cbz_section_head(
				__( 'The Royal Collection', 'crowned-by-zohbug-wp' ),
				__( 'Crowned Favourites', 'crowned-by-zohbug-wp' ),
				__( 'Our most-loved units — each one hand-finished, quality-checked and ready to reign.', 'crowned-by-zohbug-wp' )
			);

			if ( function_exists( 'wc_get_products' ) ) {
				$featured_ids = array_slice( wc_get_featured_product_ids(), 0, 8 );
				if ( empty( $featured_ids ) ) {
					$featured_ids = wc_get_products(
						array(
							'status' => 'publish',
							'limit'  => 8,
							'return' => 'ids',
						)
					);
				}
				if ( $featured_ids ) :
					?>
					<ul class="product-grid products columns-4">
						<?php
						foreach ( $featured_ids as $product_id ) {
							cbz_render_product_card( $product_id );
						}
						?>
					</ul>
					<div class="section-foot">
						<a class="link-more" href="<?php echo esc_url( wc_get_page_permalink( 'shop' ) ); ?>">
							<?php esc_html_e( 'View all crowns', 'crowned-by-zohbug-wp' ); ?>
							<?php echo cbz_icon( 'arrow', 18 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
						</a>
					</div>
				<?php endif; ?>
			<?php } else { ?>
				<div class="section-foot">
					<a class="btn btn--gold" href="<?php echo esc_url( home_url( '/shop/' ) ); ?>"><?php esc_html_e( 'View the Collection', 'crowned-by-zohbug-wp' ); ?></a>
				</div>
			<?php } ?>
		</div>
	</section>

	<!-- Brand story split -->
	<section class="section section--burgundy">
		<div class="container split">
			<div class="split__media reveal">
				<img src="<?php echo esc_url( cbz_asset( 'assets/images/editorial/brand-story.jpg' ) ); ?>"
					alt="<?php esc_attr_e( 'Inside the Crowned by Zohbug atelier — a wig maker hand-finishing a lace frontal', 'crowned-by-zohbug-wp' ); ?>"
					loading="lazy" width="800" height="1000">
			</div>
			<div class="split__body reveal">
				<p class="eyebrow"><?php esc_html_e( 'Our Story', 'crowned-by-zohbug-wp' ); ?></p>
				<h2><?php echo wp_kses_post( __( 'Born in Lagos.<br>Made for <em>Queens</em> everywhere.', 'crowned-by-zohbug-wp' ) ); ?></h2>
				<p><?php esc_html_e( 'Crowned by Zohbug began with one belief: every woman deserves to feel regal without compromise. Every unit is hand-knotted by skilled artisans, quality-checked strand by strand, and finished to a standard we\'d proudly wear ourselves.', 'crowned-by-zohbug-wp' ); ?></p>
				<div class="cluster">
					<a class="btn btn--gold" href="<?php echo esc_url( home_url( '/about/' ) ); ?>"><?php esc_html_e( 'Meet the Atelier', 'crowned-by-zohbug-wp' ); ?></a>
					<a class="btn btn--light" href="<?php echo esc_url( home_url( '/lookbook/' ) ); ?>"><?php esc_html_e( 'Explore the Lookbook', 'crowned-by-zohbug-wp' ); ?></a>
				</div>
			</div>
		</div>
	</section>

	<!-- Custom orders CTA -->
	<section class="section section--cream">
		<div class="container split split--reverse">
			<div class="split__media reveal">
				<img src="<?php echo esc_url( cbz_asset( 'assets/images/editorial/custom-wig.jpg' ) ); ?>"
					alt="<?php esc_attr_e( 'A bespoke custom wig on a mannequin in the Crowned by Zohbug studio', 'crowned-by-zohbug-wp' ); ?>"
					loading="lazy" width="800" height="1000">
			</div>
			<div class="split__body reveal">
				<p class="eyebrow"><?php esc_html_e( 'Bespoke Atelier', 'crowned-by-zohbug-wp' ); ?></p>
				<h2><?php echo wp_kses_post( __( 'Craft a Crown That\'s <em>Uniquely Yours</em>', 'crowned-by-zohbug-wp' ) ); ?></h2>
				<p><?php esc_html_e( 'Choose your texture, length, density, lace and colour — add plucked hairlines, bleached knots or a custom shade matched to your inspiration photos. We quote within 24 hours and deliver in 7–14 days.', 'crowned-by-zohbug-wp' ); ?></p>
				<a class="btn btn--primary" href="<?php echo esc_url( home_url( '/custom-orders/' ) ); ?>"><?php esc_html_e( 'Start Your Custom Order', 'crowned-by-zohbug-wp' ); ?></a>
			</div>
		</div>
	</section>

	<!-- Final CTA -->
	<section class="final-cta">
		<div class="final-cta__media" aria-hidden="true">
			<img src="<?php echo esc_url( cbz_asset( 'assets/images/editorial/final-cta.jpg' ) ); ?>" alt="" loading="lazy" width="1600" height="900">
		</div>
		<div class="container final-cta__inner reveal">
			<p class="eyebrow centered"><?php esc_html_e( 'Ready to reign?', 'crowned-by-zohbug-wp' ); ?></p>
			<h2><?php esc_html_e( 'Your Crown is Waiting', 'crowned-by-zohbug-wp' ); ?></h2>
			<p><?php esc_html_e( 'Free Lagos delivery on orders over ₦300,000 · Worldwide DHL shipping available.', 'crowned-by-zohbug-wp' ); ?></p>
			<div class="cluster cluster--center">
				<a class="btn btn--gold btn--lg" href="<?php echo esc_url( function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/shop/' ) ); ?>"><?php esc_html_e( 'Shop Now', 'crowned-by-zohbug-wp' ); ?></a>
				<a class="btn btn--light btn--lg" href="<?php echo esc_url( home_url( '/contact/' ) ); ?>"><?php esc_html_e( 'Talk to a Stylist', 'crowned-by-zohbug-wp' ); ?></a>
			</div>
		</div>
	</section>

	<!-- Newsletter -->
	<section class="section section--tight newsletter">
		<div class="container container--narrow reveal">
			<h2><?php esc_html_e( 'Join the Crown Club', 'crowned-by-zohbug-wp' ); ?></h2>
			<p><?php esc_html_e( 'Be first to see new drops, private sales and care tips — enjoy 10% off your first order with code CROWN10.', 'crowned-by-zohbug-wp' ); ?></p>
			<form class="newsletter__form js-newsletter" action="#" method="post">
				<label class="visually-hidden" for="newsletter-email"><?php esc_html_e( 'Email address', 'crowned-by-zohbug-wp' ); ?></label>
				<input class="form-input" id="newsletter-email" type="email" name="email" placeholder="<?php esc_attr_e( 'Your email address', 'crowned-by-zohbug-wp' ); ?>" required>
				<button class="btn btn--gold" type="submit"><?php esc_html_e( 'Subscribe', 'crowned-by-zohbug-wp' ); ?></button>
			</form>
		</div>
	</section>

</main>

<?php
get_footer();
