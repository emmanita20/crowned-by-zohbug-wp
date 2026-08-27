<?php
/**
 * Page template.
 *
 * @package Crowned_by_Zohbug
 */

get_header();
?>

<main id="main" class="site-main">
	<?php
	while ( have_posts() ) :
		the_post();

		// Pages built with Elementor render full-width via the_content() so
		// kit sections (hero, splits, etc.) are not constrained by the narrow
		// content column or the default page title band.
		if ( cbz_is_built_with_elementor( get_the_ID() ) ) :
			?>
		<div class="site-main--elementor">
			<article id="post-<?php the_ID(); ?>" <?php post_class( 'entry-content' ); ?>>
				<?php
				the_content();
				wp_link_pages(
					array(
						'before' => '<div class="page-links">' . esc_html__( 'Pages:', 'crowned-by-zohbug-wp' ),
						'after'  => '</div>',
					)
				);
				edit_post_link( esc_html__( 'Edit this page', 'crowned-by-zohbug-wp' ), '<p class="text-sm mt-lg">', '</p>' );
				?>
			</article>
		</div>
			<?php
		else :
			?>
		<section class="page-band">
			<div class="container">
				<?php cbz_breadcrumb(); ?>
				<h1><?php the_title(); ?></h1>
			</div>
		</section>

		<section class="section">
			<div class="container container--narrow">
				<article id="post-<?php the_ID(); ?>" <?php post_class( 'entry-content' ); ?>>
					<?php
					the_content();
					wp_link_pages(
						array(
							'before' => '<div class="page-links">' . esc_html__( 'Pages:', 'crowned-by-zohbug-wp' ),
							'after'  => '</div>',
						)
					);
					edit_post_link( esc_html__( 'Edit this page', 'crowned-by-zohbug-wp' ), '<p class="text-sm mt-lg">', '</p>' );
					?>
				</article>
			</div>
		</section>
			<?php
		endif;
	endwhile;
	?>
</main>

<?php
get_footer();
