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
	endwhile;
	?>
</main>

<?php
get_footer();
