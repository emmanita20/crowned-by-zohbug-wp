<?php
/**
 * Header template.
 *
 * @package Crowned_by_Zohbug
 */
?>
<!DOCTYPE html>
<html <?php language_attributes(); ?>>
<head>
	<meta charset="<?php bloginfo( 'charset' ); ?>">
	<meta name="viewport" content="width=device-width, initial-scale=1.0">
	<link rel="profile" href="https://gmpg.org/xfn/11">
	<?php wp_head(); ?>
</head>

<body <?php body_class(); ?>>
<?php wp_body_open(); ?>

<a class="skip-link" href="#main"><?php esc_html_e( 'Skip to content', 'crowned-by-zohbug-wp' ); ?></a>

<?php
/**
 * Announcement bar (customizable via the companion plugin / Customizer).
 */
do_action( 'cbz_announcement' );
?>

<header class="site-header" id="site-header">
	<div class="container header-inner">
		<button class="icon-btn icon-btn--menu" type="button" aria-label="<?php esc_attr_e( 'Open menu', 'crowned-by-zohbug-wp' ); ?>"
			aria-controls="mobile-nav" aria-expanded="false" data-mobile-toggle>
			<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10"/></svg>
		</button>

		<a class="logo-lockup" href="<?php echo esc_url( home_url( '/' ) ); ?>" aria-label="<?php bloginfo( 'name' ); ?>">
			<?php if ( has_custom_logo() ) : ?>
				<?php the_custom_logo(); ?>
			<?php else : ?>
				<span class="logo-badge">
					<img src="<?php echo esc_url( cbz_asset( 'assets/logo/logo-primary.jpg' ) ); ?>" alt="" width="46" height="46">
				</span>
			<?php endif; ?>
			<span class="logo-word"><?php bloginfo( 'name' ); ?></span>
		</a>

		<nav class="nav" aria-label="<?php esc_attr_e( 'Main navigation', 'crowned-by-zohbug-wp' ); ?>">
			<?php
			if ( has_nav_menu( 'primary' ) ) {
				wp_nav_menu(
					array(
						'theme_location' => 'primary',
						'container'      => false,
						'menu_class'     => 'nav-list',
						'items_wrap'     => '<ul class="%2$s" role="list">%3$s</ul>',
						'depth'          => 2,
						'fallback_cb'    => false,
					)
				);
			} else {
				echo '<ul class="nav-list" role="list">';
				if ( function_exists( 'wc_get_page_permalink' ) ) {
					echo '<li><a href="' . esc_url( wc_get_page_permalink( 'shop' ) ) . '">' . esc_html__( 'Shop', 'crowned-by-zohbug-wp' ) . '</a></li>';
				}
				echo '<li><a href="' . esc_url( home_url( '/lookbook/' ) ) . '">' . esc_html__( 'Lookbook', 'crowned-by-zohbug-wp' ) . '</a></li>';
				echo '<li><a href="' . esc_url( home_url( '/custom-orders/' ) ) . '">' . esc_html__( 'Custom Orders', 'crowned-by-zohbug-wp' ) . '</a></li>';
				echo '<li><a href="' . esc_url( home_url( '/wig-care/' ) ) . '">' . esc_html__( 'Wig Care', 'crowned-by-zohbug-wp' ) . '</a></li>';
				echo '<li><a href="' . esc_url( home_url( '/about/' ) ) . '">' . esc_html__( 'About', 'crowned-by-zohbug-wp' ) . '</a></li>';
				echo '</ul>';
			}
			?>
		</nav>

		<div class="header-actions">
			<button class="icon-btn" type="button" data-open-search aria-label="<?php esc_attr_e( 'Search products', 'crowned-by-zohbug-wp' ); ?>">
				<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/></svg>
			</button>
			<a class="icon-btn" href="<?php echo esc_url( function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'myaccount' ) : home_url( '/my-account/' ) ); ?>"
				aria-label="<?php esc_attr_e( 'Account', 'crowned-by-zohbug-wp' ); ?>">
				<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.4-3.6 4.4-5.5 8-5.5s6.6 1.9 8 5.5"/></svg>
			</a>
			<a class="icon-btn" href="<?php echo esc_url( home_url( '/wishlist/' ) ); ?>" aria-label="<?php esc_attr_e( 'Wishlist', 'crowned-by-zohbug-wp' ); ?>">
				<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.5C7 16.5 3 13 3 8.9 3 6.2 5.1 4 7.8 4c1.7 0 3.2.8 4.2 2.2C13 4.8 14.5 4 16.2 4 18.9 4 21 6.2 21 8.9c0 4.1-4 7.6-9 11.6z"/></svg>
			</a>
			<a class="icon-btn" href="<?php echo esc_url( function_exists( 'wc_get_cart_url' ) ? wc_get_cart_url() : home_url( '/cart/' ) ); ?>"
				aria-label="<?php esc_attr_e( 'Open shopping bag', 'crowned-by-zohbug-wp' ); ?>">
				<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1 13H6L5 8z"/><path d="M8.5 10V6.5a3.5 3.5 0 0 1 7 0V10"/></svg>
				<?php if ( function_exists( 'WC' ) && WC()->cart ) : ?>
					<span class="count-bubble" data-cart-count data-count="<?php echo esc_attr( WC()->cart->get_cart_contents_count() ); ?>"><?php echo esc_html( WC()->cart->get_cart_contents_count() ); ?></span>
				<?php endif; ?>
			</a>
			<a class="btn btn--gold btn--sm header-cta" href="<?php echo esc_url( function_exists( 'wc_get_page_permalink' ) ? wc_get_page_permalink( 'shop' ) : home_url( '/shop/' ) ); ?>"><?php esc_html_e( 'Shop Now', 'crowned-by-zohbug-wp' ); ?></a>
		</div>
	</div>

	<?php if ( has_nav_menu( 'primary' ) ) : ?>
		<nav id="mobile-nav" class="mobile-nav" aria-label="<?php esc_attr_e( 'Mobile navigation', 'crowned-by-zohbug-wp' ); ?>">
			<?php
			wp_nav_menu(
				array(
					'theme_location' => 'primary',
					'container'      => false,
					'menu_class'     => 'mobile-nav__list',
					'items_wrap'     => '<ul class="%2$s" role="list">%3$s</ul>',
					'depth'          => 2,
					'fallback_cb'    => false,
				)
			);
			?>
		</nav>
	<?php endif; ?>
</header>
