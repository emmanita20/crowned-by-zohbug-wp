<?php
/**
 * Custom search form.
 *
 * @package Crowned_by_Zohbug
 */

?>
<form role="search" method="get" class="search-form newsletter__form" action="<?php echo esc_url( home_url( '/' ) ); ?>">
	<label class="visually-hidden" for="cbz-search-<?php echo esc_attr( uniqid() ); ?>"><?php esc_html_e( 'Search for:', 'crowned-by-zohbug-wp' ); ?></label>
	<input type="search" class="form-input" id="cbz-search-field" placeholder="<?php esc_attr_e( 'Search crowns, journals…', 'crowned-by-zohbug-wp' ); ?>"
		value="<?php echo esc_attr( get_search_query() ); ?>" name="s">
	<button type="submit" class="btn btn--gold"><?php esc_html_e( 'Search', 'crowned-by-zohbug-wp' ); ?></button>
</form>
