<?php
/**
 * Single post template.
 *
 * @package Crowned_by_Zohbug
 */

get_header();
?>

<main id="main" class="site-main">
	<section class="section">
		<div class="container container--narrow">
			<?php
			while ( have_posts() ) :
				the_post();
				?>
				<article id="post-<?php the_ID(); ?>" <?php post_class( 'post-single' ); ?>>
					<nav class="breadcrumbs" aria-label="<?php esc_attr_e( 'Breadcrumb', 'crowned-by-zohbug-wp' ); ?>">
						<ol>
							<li><a href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php esc_html_e( 'Home', 'crowned-by-zohbug-wp' ); ?></a></li>
							<li aria-current="page"><?php the_title(); ?></li>
						</ol>
					</nav>

					<p class="eyebrow"><?php echo esc_html( get_the_date() ); ?></p>
					<h1 class="post-single__title"><?php the_title(); ?></h1>

					<?php if ( has_post_thumbnail() ) : ?>
						<div class="post-single__media media media--wide"><?php the_post_thumbnail( 'cbz-wide' ); ?></div>
					<?php endif; ?>

					<div class="post-single__content entry-content">
						<?php
						the_content();
						wp_link_pages(
							array(
								'before' => '<div class="page-links">' . esc_html__( 'Pages:', 'crowned-by-zohbug-wp' ),
								'after'  => '</div>',
							)
						);
						?>
					</div>

					<footer class="post-single__foot">
						<?php
						$cats = get_the_category_list( ', ' );
						$tags = get_the_tag_list( '', ', ' );
						if ( $cats ) {
							echo '<p class="text-sm">' . wp_kses_post( $cats ) . '</p>';
						}
						if ( $tags ) {
							echo '<p class="text-sm">' . wp_kses_post( $tags ) . '</p>';
						}
						?>
					</footer>
				</article>

				<?php
				if ( comments_open() || get_comments_number() ) {
					comments_template();
				}
			endwhile;
			?>
		</div>
	</section>
</main>

<?php
get_footer();
